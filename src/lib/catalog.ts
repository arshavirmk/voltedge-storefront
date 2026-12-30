import type {
  AvailabilityFilter,
  BrandSlug,
  CatalogQuery,
  CatalogResult,
  CatalogSort,
  CategorySlug,
  Product,
  StockStatus,
} from "@/types";
import { BRAND_MAP } from "@/data/brands";
import { CATEGORY_MAP } from "@/data/categories";

export const DEFAULT_PER_PAGE = 12;
export const CATALOG_SORTS: CatalogSort[] = [
  "featured",
  "price-asc",
  "price-desc",
  "rating",
  "newest",
  "name-asc",
];
export const AVAILABILITY_FILTERS: AvailabilityFilter[] = ["all", "in_stock", "on_sale"];

export const SORT_LABELS: Record<CatalogSort, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Top Rated",
  newest: "Newest",
  "name-asc": "Name: A to Z",
};

export const AVAILABILITY_LABELS: Record<AvailabilityFilter, string> = {
  all: "All products",
  in_stock: "In stock only",
  on_sale: "On sale",
};

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= 5) return "low_stock";
  return "in_stock";
}

export function getStockLabel(stock: number): string {
  if (stock <= 0) return "Out of stock";
  if (stock <= 5) return `Only ${stock} left`;
  return "In stock";
}

export function isOnSale(product: Product): boolean {
  return product.compareAtPriceCents !== null && product.compareAtPriceCents > product.priceCents;
}

export type ProductBadge = "sale" | "new" | "best";

export function getProductBadges(product: Product): ProductBadge[] {
  const badges: ProductBadge[] = [];
  if (isOnSale(product)) badges.push("sale");
  if (product.isNew) badges.push("new");
  if (product.isBestSeller) badges.push("best");
  return badges;
}

export function getPrimaryImage(product: Product): string {
  return product.images[0]?.src ?? "/images/editorial/hero.jpg";
}

export function getProductById(products: Product[], id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getProductBySlug(products: Product[], slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

function tokenizeSearch(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9.%\-\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
}

function buildSearchHaystack(product: Product): string {
  return [
    product.name,
    product.sku,
    product.shortDescription,
    product.description,
    product.tags.join(" "),
    BRAND_MAP[product.brand]?.name ?? product.brand,
    CATEGORY_MAP[product.category]?.name ?? product.category,
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesSearch(product: Product, query: string): boolean {
  const tokens = tokenizeSearch(query);
  if (tokens.length === 0) return true;
  const haystack = buildSearchHaystack(product);
  return tokens.every((token) => haystack.includes(token));
}

export function searchProducts(products: Product[], query: string, limit?: number): Product[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const tokens = tokenizeSearch(trimmed);
  const scored = products
    .filter((product) => matchesSearch(product, trimmed))
    .map((product) => {
      const name = product.name.toLowerCase();
      const brand = (BRAND_MAP[product.brand]?.name ?? "").toLowerCase();
      const sku = product.sku.toLowerCase();
      let score = product.popularity / 100;
      const phrase = trimmed.toLowerCase();
      if (name.startsWith(phrase)) score += 40;
      else if (name.includes(phrase)) score += 20;
      if (sku === phrase) score += 35;
      if (brand.includes(phrase)) score += 8;
      for (const tag of product.tags) {
        if (tag === phrase) score += 10;
        else if (tag.startsWith(phrase)) score += 4;
      }
      for (const token of tokens) {
        if (name.split(/\s+/).some((word) => word.startsWith(token))) score += 5;
      }
      return { product, score };
    })
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name));
  const results = scored.map((entry) => entry.product);
  return typeof limit === "number" ? results.slice(0, limit) : results;
}

function sortProducts(products: Product[], sort: CatalogSort): Product[] {
  const sorted = [...products];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.priceCents - b.priceCents || a.name.localeCompare(b.name));
    case "price-desc":
      return sorted.sort((a, b) => b.priceCents - a.priceCents || a.name.localeCompare(b.name));
    case "rating":
      return sorted.sort(
        (a, b) =>
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount ||
          b.popularity - a.popularity ||
          a.name.localeCompare(b.name),
      );
    case "newest":
      return sorted.sort(
        (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
      );
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "featured":
    default:
      return sorted.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.popularity - a.popularity ||
          a.name.localeCompare(b.name),
      );
  }
}

export function filterAndSortProducts(
  products: Product[],
  query: CatalogQuery,
  fixedCategory?: CategorySlug,
): Product[] {
  let result = [...products];

  const category = fixedCategory ?? (query.category && query.category !== "all" ? query.category : null);
  if (category) {
    result = result.filter((product) => product.category === category);
  }

  const brand: BrandSlug | "all" = query.brand ?? "all";
  if (brand !== "all") {
    result = result.filter((product) => product.brand === brand);
  }

  if (query.q && query.q.trim()) {
    result = result.filter((product) => matchesSearch(product, query.q ?? ""));
  }

  if (typeof query.minPrice === "number" && Number.isFinite(query.minPrice)) {
    result = result.filter((product) => product.priceCents >= Math.round(query.minPrice! * 100));
  }
  if (typeof query.maxPrice === "number" && Number.isFinite(query.maxPrice)) {
    result = result.filter((product) => product.priceCents <= Math.round(query.maxPrice! * 100));
  }

  const availability: AvailabilityFilter = query.availability ?? "all";
  if (availability === "in_stock") {
    result = result.filter((product) => product.stock > 0);
  } else if (availability === "on_sale") {
    result = result.filter((product) => isOnSale(product));
  }

  return sortProducts(result, query.sort ?? "featured");
}

export function paginateProducts(
  products: Product[],
  page = 1,
  perPage = DEFAULT_PER_PAGE,
): Pick<CatalogResult, "items" | "page" | "perPage" | "totalPages"> {
  const safePerPage = Math.max(1, Math.floor(perPage));
  const totalPages = Math.max(1, Math.ceil(products.length / safePerPage));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePerPage;
  return {
    items: products.slice(start, start + safePerPage),
    page: safePage,
    perPage: safePerPage,
    totalPages,
  };
}

export function queryCatalog(
  products: Product[],
  query: CatalogQuery,
  fixedCategory?: CategorySlug,
): CatalogResult {
  const scope = fixedCategory
    ? products.filter((product) => product.category === fixedCategory)
    : products;
  let priceBounds: CatalogResult["priceBounds"] = null;
  if (scope.length > 0) {
    const prices = scope.map((product) => product.priceCents);
    priceBounds = { minCents: Math.min(...prices), maxCents: Math.max(...prices) };
  }
  const filtered = filterAndSortProducts(products, query, fixedCategory);
  const perPage = query.perPage ?? DEFAULT_PER_PAGE;
  const paginated = paginateProducts(filtered, query.page ?? 1, perPage);
  return {
    ...paginated,
    total: filtered.length,
    priceBounds,
  };
}

export function getRelatedProducts(product: Product, products: Product[], limit = 4): Product[] {
  const sameCategory = products
    .filter((candidate) => candidate.id !== product.id && candidate.category === product.category)
    .sort(
      (a, b) =>
        b.popularity - a.popularity ||
        b.rating - a.rating ||
        a.name.localeCompare(b.name),
    );
  const sameBrand = products
    .filter(
      (candidate) =>
        candidate.id !== product.id &&
        candidate.brand === product.brand &&
        !sameCategory.some((entry) => entry.id === candidate.id),
    )
    .sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
  const fallback = products
    .filter(
      (candidate) =>
        candidate.id !== product.id &&
        !sameCategory.some((entry) => entry.id === candidate.id) &&
        !sameBrand.some((entry) => entry.id === candidate.id),
    )
    .sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
  return [...sameCategory, ...sameBrand, ...fallback].slice(0, limit);
}

export function getFeaturedProducts(products: Product[], limit = 8): Product[] {
  const featured = sortProducts(
    products.filter((product) => product.isFeatured),
    "featured",
  );
  if (featured.length >= limit) return featured.slice(0, limit);
  const extras = sortProducts(
    products.filter((product) => !product.isFeatured),
    "featured",
  );
  return [...featured, ...extras].slice(0, limit);
}

export function getNewArrivals(products: Product[], limit = 4): Product[] {
  return sortProducts(
    products.filter((product) => product.isNew),
    "newest",
  ).slice(0, limit);
}

export function getBestSellers(products: Product[], limit = 4): Product[] {
  return sortProducts(
    products.filter((product) => product.isBestSeller),
    "featured",
  ).slice(0, limit);
}

export function getSaleProducts(products: Product[], limit = 8): Product[] {
  return products
    .filter(isOnSale)
    .sort((a, b) => {
      const savingsA = a.compareAtPriceCents !== null ? a.compareAtPriceCents - a.priceCents : 0;
      const savingsB = b.compareAtPriceCents !== null ? b.compareAtPriceCents - b.priceCents : 0;
      return savingsB - savingsA || b.popularity - a.popularity;
    })
    .slice(0, limit);
}

export function getCategoryCounts(products: Product[]): Record<CategorySlug, number> {
  const counts = Object.fromEntries(
    Object.keys(CATEGORY_MAP).map((slug) => [slug, 0]),
  ) as Record<CategorySlug, number>;
  for (const product of products) {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
  }
  return counts;
}

export function getBrandCounts(products: Product[]): Record<BrandSlug, number> {
  const counts = Object.fromEntries(
    Object.keys(BRAND_MAP).map((slug) => [slug, 0]),
  ) as Record<BrandSlug, number>;
  for (const product of products) {
    counts[product.brand] = (counts[product.brand] ?? 0) + 1;
  }
  return counts;
}

export function getCategoryStartingPrice(products: Product[], category: CategorySlug): number | null {
  const prices = products
    .filter((product) => product.category === category)
    .map((product) => product.priceCents);
  if (prices.length === 0) return null;
  return Math.min(...prices);
}
