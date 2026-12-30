import { describe, expect, it } from "vitest";
import { BRANDS, BRAND_MAP } from "@/data/brands";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import {
  filterAndSortProducts,
  getBestSellers,
  getBrandCounts,
  getCategoryCounts,
  getFeaturedProducts,
  getNewArrivals,
  getProductBadges,
  getRelatedProducts,
  getSaleProducts,
  getStockLabel,
  getStockStatus,
  isOnSale,
  paginateProducts,
  queryCatalog,
  searchProducts,
} from "@/lib/catalog";
import { buildCatalogHref, hasNoindexCatalogParams, parseCatalogQuery } from "@/lib/catalog-query";

const bySlug = (slug: string) => {
  const product = SEED_PRODUCTS.find((entry) => entry.slug === slug);
  if (!product) throw new Error(`Missing product fixture: ${slug}`);
  return product;
};

describe("seed catalog integrity", () => {
  it("contains 28 products across 7 categories and all 8 brands", () => {
    expect(SEED_PRODUCTS).toHaveLength(28);
    expect(CATEGORIES).toHaveLength(7);
    expect(BRANDS).toHaveLength(8);
    const counts = getCategoryCounts(SEED_PRODUCTS);
    expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(28);
    expect(counts["circuit-protection"]).toBe(3);
    expect(counts["cables-wires"]).toBe(5);
    expect(counts["lighting-led"]).toBe(4);
    expect(counts["switches-sockets"]).toBe(4);
    expect(counts["electrical-tools"]).toBe(4);
    expect(counts["power-distribution"]).toBe(4);
    expect(counts["industrial-electrical-equipment"]).toBe(4);
    const brandCounts = getBrandCounts(SEED_PRODUCTS);
    for (const brand of BRANDS) {
      expect(brandCounts[brand.slug]).toBeGreaterThan(0);
    }
  });

  it("has unique ids, slugs, SKUs and valid pricing", () => {
    const ids = new Set(SEED_PRODUCTS.map((product) => product.id));
    const slugs = new Set(SEED_PRODUCTS.map((product) => product.slug));
    const skus = new Set(SEED_PRODUCTS.map((product) => product.sku));
    expect(ids.size).toBe(28);
    expect(slugs.size).toBe(28);
    expect(skus.size).toBe(28);
    for (const product of SEED_PRODUCTS) {
      expect(Number.isInteger(product.priceCents)).toBe(true);
      expect(product.priceCents).toBeGreaterThan(0);
      if (product.compareAtPriceCents !== null) {
        expect(product.compareAtPriceCents).toBeGreaterThan(product.priceCents);
      }
      expect(Number.isInteger(product.stock)).toBe(true);
      expect(product.stock).toBeGreaterThanOrEqual(0);
      expect(product.images).toHaveLength(3);
      expect(product.features.length).toBeGreaterThanOrEqual(4);
      expect(product.specs.length).toBeGreaterThanOrEqual(6);
      expect(CATEGORY_MAP[product.category]).toBeDefined();
      expect(BRAND_MAP[product.brand]).toBeDefined();
    }
  });

  it("keeps ratings consistent with seeded demo reviews", () => {
    for (const product of SEED_PRODUCTS) {
      expect(product.reviews).toHaveLength(3);
      expect(product.reviewCount).toBe(product.reviews.length);
      const average =
        Math.round(
          (product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length) * 10,
        ) / 10;
      expect(product.rating).toBe(average);
      for (const review of product.reviews) {
        expect(review.id.startsWith(product.id)).toBe(true);
        expect(review.date <= "2026-12-27").toBe(true);
      }
    }
  });

  it("includes low-stock, out-of-stock, on-sale and new products", () => {
    expect(SEED_PRODUCTS.filter((product) => getStockStatus(product.stock) === "low_stock")).toHaveLength(3);
    expect(SEED_PRODUCTS.filter((product) => getStockStatus(product.stock) === "out_of_stock")).toHaveLength(1);
    expect(SEED_PRODUCTS.filter(isOnSale)).toHaveLength(10);
    expect(SEED_PRODUCTS.filter((product) => product.isNew)).toHaveLength(6);
    expect(SEED_PRODUCTS.filter((product) => product.isBestSeller)).toHaveLength(5);
    expect(SEED_PRODUCTS.filter((product) => product.isFeatured)).toHaveLength(8);
    expect(getStockLabel(0)).toBe("Out of stock");
    expect(getStockLabel(3)).toBe("Only 3 left");
    expect(getStockLabel(40)).toBe("In stock");
  });
});

describe("catalog search, filters and sorting", () => {
  it("searches names, SKUs, tags and brands, ranking name matches first", () => {
    expect(searchProducts(SEED_PRODUCTS, "multimeter")[0].slug).toBe("vx-820-digital-multimeter");
    expect(searchProducts(SEED_PRODUCTS, "PL-VXCM60")[0].slug).toBe("vx-cm60-clamp-meter");
    expect(searchProducts(SEED_PRODUCTS, "breakerpoint").every((product) => product.brand === "breakerpoint")).toBe(true);
    expect(searchProducts(SEED_PRODUCTS, "solar inverter").map((product) => product.slug)).toContain("hybrid-solar-inverter-5kw");
    expect(searchProducts(SEED_PRODUCTS, "zzzznotathing")).toHaveLength(0);
    expect(searchProducts(SEED_PRODUCTS, "")).toHaveLength(0);
    expect(searchProducts(SEED_PRODUCTS, "led", 2)).toHaveLength(2);
  });

  it("filters by category, brand, price and availability", () => {
    const tools = filterAndSortProducts(SEED_PRODUCTS, { category: "electrical-tools" });
    expect(tools).toHaveLength(4);
    expect(tools.every((product) => product.category === "electrical-tools")).toBe(true);

    const phaselab = filterAndSortProducts(SEED_PRODUCTS, { brand: "phaselab" });
    expect(phaselab).toHaveLength(4);

    const inStock = filterAndSortProducts(SEED_PRODUCTS, { availability: "in_stock" });
    expect(inStock).toHaveLength(27);

    const onSale = filterAndSortProducts(SEED_PRODUCTS, { availability: "on_sale" });
    expect(onSale).toHaveLength(10);

    const cheap = filterAndSortProducts(SEED_PRODUCTS, { maxPrice: 12 });
    expect(cheap.length).toBeGreaterThan(0);
    expect(cheap.every((product) => product.priceCents <= 1200)).toBe(true);

    const range = filterAndSortProducts(SEED_PRODUCTS, { minPrice: 40, maxPrice: 80 });
    expect(range.every((product) => product.priceCents >= 4000 && product.priceCents <= 8000)).toBe(true);

    const combined = filterAndSortProducts(SEED_PRODUCTS, {
      category: "electrical-tools",
      q: "kit",
    });
    expect(combined.map((product) => product.slug)).toEqual(["installation-test-kit"]);
  });

  it("sorts products in each supported order", () => {
    const priceAsc = filterAndSortProducts(SEED_PRODUCTS, { sort: "price-asc" });
    expect(priceAsc[0].priceCents).toBeLessThanOrEqual(priceAsc[priceAsc.length - 1].priceCents);
    expect(priceAsc[0].slug).toBe("lumen-core-a19-led-bulb");

    const priceDesc = filterAndSortProducts(SEED_PRODUCTS, { sort: "price-desc" });
    expect(priceDesc[0].slug).toBe("main-distribution-switchboard");

    const newest = filterAndSortProducts(SEED_PRODUCTS, { sort: "newest" });
    for (let i = 1; i < newest.length; i += 1) {
      expect(newest[i - 1].createdAt >= newest[i].createdAt).toBe(true);
    }

    const rating = filterAndSortProducts(SEED_PRODUCTS, { sort: "rating" });
    for (let i = 1; i < rating.length; i += 1) {
      expect(rating[i - 1].rating).toBeGreaterThanOrEqual(rating[i].rating);
    }

    const names = filterAndSortProducts(SEED_PRODUCTS, { sort: "name-asc" });
    expect([...names].map((product) => product.name)).toEqual(
      names.map((product) => product.name).sort((a, b) => a.localeCompare(b)),
    );

    const featured = filterAndSortProducts(SEED_PRODUCTS, { sort: "featured" });
    expect(featured.slice(0, 8).every((product) => product.isFeatured)).toBe(true);
  });

  it("paginates and clamps out-of-range pages", () => {
    const firstPage = queryCatalog(SEED_PRODUCTS, { page: 1 });
    expect(firstPage.items).toHaveLength(12);
    expect(firstPage.total).toBe(28);
    expect(firstPage.totalPages).toBe(3);

    const lastPage = queryCatalog(SEED_PRODUCTS, { page: 3 });
    expect(lastPage.page).toBe(3);
    expect(lastPage.items).toHaveLength(4);

    const clamped = queryCatalog(SEED_PRODUCTS, { page: 99 });
    expect(clamped.page).toBe(3);
    expect(clamped.items).toHaveLength(4);

    const categoryPage = queryCatalog(SEED_PRODUCTS, { category: "lighting-led" }, "lighting-led");
    expect(categoryPage.total).toBe(4);
    expect(categoryPage.priceBounds).toEqual({ minCents: 690, maxCents: 5800 });
    const paginated = paginateProducts(SEED_PRODUCTS, 0, 12);
    expect(paginated.page).toBe(1);
  });

  it("builds curated product collections", () => {
    expect(getFeaturedProducts(SEED_PRODUCTS, 8)).toHaveLength(8);
    expect(getFeaturedProducts(SEED_PRODUCTS, 8).every((product) => product.isFeatured)).toBe(true);
    expect(getNewArrivals(SEED_PRODUCTS, 4)).toHaveLength(4);
    expect(getBestSellers(SEED_PRODUCTS, 4)).toHaveLength(4);
    const sale = getSaleProducts(SEED_PRODUCTS, 8);
    expect(sale.length).toBeGreaterThan(0);
    expect(sale.every(isOnSale)).toBe(true);
    const savings = sale.map((product) => (product.compareAtPriceCents ?? 0) - product.priceCents);
    expect(savings).toEqual([...savings].sort((a, b) => b - a));
  });

  it("returns related products from the same category first", () => {
    const product = bySlug("din-rail-miniature-circuit-breaker");
    const related = getRelatedProducts(product, SEED_PRODUCTS, 4);
    expect(related).toHaveLength(4);
    expect(related.every((entry) => entry.id !== product.id)).toBe(true);
    expect(related.slice(0, 2).every((entry) => entry.category === product.category)).toBe(true);
    expect(related.some((entry) => entry.brand === product.brand && entry.id !== product.id)).toBe(true);
  });

  it("returns product badges in consistent order", () => {
    expect(getProductBadges(bySlug("din-rail-miniature-circuit-breaker"))).toEqual(["sale", "best"]);
    expect(getProductBadges(bySlug("lumen-core-a19-led-bulb"))).toEqual(["best"]);
    expect(getProductBadges(bySlug("vx-cm60-clamp-meter"))).toEqual(["new"]);
    expect(getProductBadges(bySlug("heritage-led-filament-bulb"))).toEqual([]);
  });
});

describe("catalog URL query helpers", () => {
  it("parses and normalizes valid query parameters", () => {
    const query = parseCatalogQuery({
      q: "  breaker  ",
      category: "electrical-tools",
      brand: "phaselab",
      availability: "on_sale",
      sort: "price-asc",
      min: "50",
      max: "10",
      page: "2",
    });
    expect(query).toMatchObject({
      q: "breaker",
      category: "electrical-tools",
      brand: "phaselab",
      availability: "on_sale",
      sort: "price-asc",
      minPrice: 10,
      maxPrice: 50,
      page: 2,
      perPage: 12,
    });
  });

  it("drops unknown or default values", () => {
    const query = parseCatalogQuery({
      category: "made-up",
      brand: "nope",
      availability: "bogus",
      sort: "bogus",
      min: "-2",
      max: "abc",
      page: "0",
    });
    expect(query).toMatchObject({ page: 1, perPage: 12 });
    expect(query.category).toBeUndefined();
    expect(query.brand).toBeUndefined();
    expect(query.availability).toBeUndefined();
    expect(query.sort).toBeUndefined();
    expect(query.minPrice).toBeUndefined();
    expect(query.maxPrice).toBeUndefined();
  });

  it("honors a fixed category and caps search length", () => {
    const query = parseCatalogQuery({ category: "lighting-led", q: "x".repeat(200) }, "lighting-led");
    expect(query.category).toBeUndefined();
    expect(query.q).toHaveLength(80);
  });

  it("builds clean canonical-ish hrefs with only non-default params", () => {
    expect(buildCatalogHref("/shop", {})).toBe("/shop");
    expect(
      buildCatalogHref("/shop", {
        q: "led bulb",
        category: "lighting-led",
        brand: "lumengrid",
        availability: "on_sale",
        minPrice: 5,
        maxPrice: 60,
        sort: "price-asc",
        page: 2,
      }),
    ).toBe(
      "/shop?q=led+bulb&category=lighting-led&brand=lumengrid&availability=on_sale&min=5&max=60&sort=price-asc&page=2",
    );
    expect(buildCatalogHref("/categories/lighting-led", { category: "lighting-led", sort: "featured", page: 1 }, "lighting-led")).toBe(
      "/categories/lighting-led",
    );
  });

  it("flags filtered or paginated URLs for noindex", () => {
    expect(hasNoindexCatalogParams({})).toBe(false);
    expect(hasNoindexCatalogParams({ sort: "featured", page: "1", availability: "all" })).toBe(false);
    expect(hasNoindexCatalogParams({ q: "led" })).toBe(true);
    expect(hasNoindexCatalogParams({ brand: "lumengrid" })).toBe(true);
    expect(hasNoindexCatalogParams({ availability: "on_sale" })).toBe(true);
    expect(hasNoindexCatalogParams({ page: "2" })).toBe(true);
    expect(hasNoindexCatalogParams({ sort: "newest" })).toBe(true);
    expect(hasNoindexCatalogParams({ min: "10" })).toBe(true);
    expect(hasNoindexCatalogParams({ category: "cables-wires" })).toBe(true);
  });
});
