import { expect, test, type Page } from "@playwright/test";
import {
  PRIMARY_PRODUCT,
  addPrimaryProductToCart,
  expectNoA11yViolations,
  signInAdmin,
  signInCustomer,
} from "./helpers";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const INDEXABLE_PAGES: Array<{ path: string; heading: string }> = [
  { path: "/", heading: "The current" },
  { path: "/shop", heading: "Shop all electrical supplies" },
  { path: "/categories/circuit-protection", heading: "Circuit Protection" },
  { path: `/product/${PRIMARY_PRODUCT.slug}`, heading: PRIMARY_PRODUCT.name },
  { path: "/brands", heading: "Eight specialist brands. One dependable supply." },
  { path: "/about", heading: "Built for the people who keep the power on." },
  { path: "/faq", heading: "Help & FAQ" },
  { path: "/shipping-returns", heading: "Shipping & returns" },
  { path: "/image-credits", heading: "Image credits" },
];

const NOINDEX_PATHS = [
  "/shop?q=breaker",
  "/shop?sort=price-asc",
  "/shop?page=2",
  "/categories/circuit-protection?brand=breakerpoint",
  "/cart",
  "/checkout",
  "/order-confirmation",
  "/sign-in",
  "/register",
  "/account",
  "/account/orders",
  "/admin",
  "/admin/sign-in",
  "/admin/products",
  "/admin/products/new",
  "/admin/orders",
];

async function collectJsonLdTypes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const types: string[] = [];
    const visit = (value: unknown) => {
      if (Array.isArray(value)) {
        value.forEach(visit);
        return;
      }
      if (!value || typeof value !== "object") return;
      const record = value as Record<string, unknown>;
      const type = record["@type"];
      if (typeof type === "string") types.push(type);
      else if (Array.isArray(type)) {
        for (const item of type) {
          if (typeof item === "string") types.push(item);
        }
      }
      for (const nested of Object.values(record)) visit(nested);
    };
    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
    for (const script of scripts) {
      visit(JSON.parse(script.textContent ?? "null"));
    }
    return types;
  });
}

test.describe("SEO and structured data", () => {
  test("indexable pages expose titles, descriptions, canonicals, robots and OG images", async ({
    page,
  }) => {
    for (const entry of INDEXABLE_PAGES) {
      await page.goto(entry.path);
      await expect(page.getByRole("heading", { level: 1 }).first()).toContainText(entry.heading);
      await expect(page).toHaveTitle(/VoltEdge/, { timeout: 10_000 });

      const description = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(description.length, `meta description for ${entry.path}`).toBeGreaterThan(40);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      const expectedCanonical = entry.path === "/" ? SITE_URL : `${SITE_URL}${entry.path}`;
      expect(canonical, `canonical for ${entry.path}`).toBe(expectedCanonical);

      const robots = (await page.locator('meta[name="robots"]').getAttribute("content")) ?? "";
      expect(robots, `robots for ${entry.path}`).not.toContain("noindex");

      const ogImage = (await page.locator('meta[property="og:image"]').getAttribute("content")) ?? "";
      if (entry.path.startsWith("/product/") || entry.path.startsWith("/categories/")) {
        expect(ogImage, `og:image for ${entry.path}`).toMatch(/\/images\/.+\.(jpg|jpeg|png|webp)$/);
      } else {
        expect(ogImage, `og:image for ${entry.path}`).toContain("/images/og-image.jpg");
      }
    }
  });

  test("filtered catalog URLs and transactional pages are noindex", async ({ page }) => {
    for (const path of NOINDEX_PATHS) {
      await page.goto(path);
      const robots = (await page.locator('meta[name="robots"]').getAttribute("content")) ?? "";
      expect(robots, `robots meta for ${path}`).toContain("noindex");
    }
  });

  test("structured data matches page type and omits demo review markup", async ({ page }) => {
    await page.goto("/");
    let types = await collectJsonLdTypes(page);
    expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite"]));

    await page.goto(`/product/${PRIMARY_PRODUCT.slug}`);
    types = await collectJsonLdTypes(page);
    expect(types).toEqual(expect.arrayContaining(["Product", "Offer", "BreadcrumbList"]));
    const productLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
    expect(productLd).not.toContain("aggregateRating");
    expect(productLd).not.toContain('"review"');

    await page.goto("/faq");
    types = await collectJsonLdTypes(page);
    expect(types).toEqual(expect.arrayContaining(["FAQPage", "Question", "Answer", "BreadcrumbList"]));

    await page.goto("/categories/circuit-protection");
    types = await collectJsonLdTypes(page);
    expect(types).toEqual(expect.arrayContaining(["CollectionPage", "ItemList", "BreadcrumbList"]));

    for (const path of ["/brands", "/about", "/shipping-returns", "/image-credits"]) {
      await page.goto(path);
      types = await collectJsonLdTypes(page);
      expect(types, `breadcrumb JSON-LD on ${path}`).toContain("BreadcrumbList");
    }
  });

  test("sitemap, robots, manifest, icon and OG image are served", async ({ request, page }) => {
    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    expect(sitemapResponse.headers()["content-type"] ?? "").toMatch(/xml/);
    const sitemap = await sitemapResponse.text();
    expect(sitemap).toContain(`${SITE_URL}/product/${PRIMARY_PRODUCT.slug}`);
    expect(sitemap).toContain(`${SITE_URL}/categories/circuit-protection`);
    expect(sitemap).toContain(`${SITE_URL}/brands`);
    expect(sitemap).toContain(`${SITE_URL}/faq`);
    expect(sitemap).not.toContain("/admin");
    expect(sitemap.match(/<loc>/g)?.length ?? 0).toBe(42);

    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.status()).toBe(200);
    const robots = await robotsResponse.text();
    for (const path of ["/admin", "/account", "/cart", "/checkout", "/order-confirmation", "/sign-in", "/register"]) {
      expect(robots).toContain(`Disallow: ${path}`);
    }
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);

    const manifestResponse = await request.get("/manifest.webmanifest");
    expect(manifestResponse.status()).toBe(200);
    const manifest = (await manifestResponse.json()) as {
      name: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.name).toContain("VoltEdge");
    expect(manifest.icons[0]?.src).toBe("/icon.svg");

    const iconResponse = await request.get("/icon.svg");
    expect(iconResponse.status()).toBe(200);
    expect(iconResponse.headers()["content-type"] ?? "").toContain("image/svg+xml");

    const ogResponse = await request.get("/images/og-image.jpg");
    expect(ogResponse.status()).toBe(200);
    expect(ogResponse.headers()["content-type"] ?? "").toContain("image/jpeg");
    expect((await ogResponse.body()).byteLength).toBeGreaterThan(100_000);

    await page.goto("/");
    expect(await page.locator('meta[property="og:image"]').getAttribute("content")).toContain(
      "/images/og-image.jpg",
    );
    expect(await page.locator('meta[name="twitter:card"]').getAttribute("content")).toBe(
      "summary_large_image",
    );
  });
});

const PUBLIC_A11Y_PAGES: Array<{ name: string; path: string; ready: (page: Page) => Promise<void> }> = [
  {
    name: "homepage",
    path: "/",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("The current");
    },
  },
  {
    name: "shop catalog",
    path: "/shop",
    ready: async (page) => {
      await expect(page.locator('a[href^="/product/"]').first()).toBeVisible();
      await expect(page.getByLabel("Search the catalog")).toBeVisible();
    },
  },
  {
    name: "category page",
    path: "/categories/circuit-protection",
    ready: async (page) => {
      await expect(page.locator('a[href^="/product/"]').first()).toBeVisible();
    },
  },
  {
    name: "product detail",
    path: `/product/${PRIMARY_PRODUCT.slug}`,
    ready: async (page) => {
      await expect(page.getByRole("button", { name: /^Add to cart/ })).toBeVisible();
    },
  },
  {
    name: "brands",
    path: "/brands",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Eight specialist brands");
    },
  },
  {
    name: "about",
    path: "/about",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Built for the people");
    },
  },
  {
    name: "FAQ",
    path: "/faq",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Help & FAQ");
    },
  },
  {
    name: "shipping and returns",
    path: "/shipping-returns",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Shipping & returns");
    },
  },
  {
    name: "image credits",
    path: "/image-credits",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Image credits");
    },
  },
  {
    name: "sign in",
    path: "/sign-in",
    ready: async (page) => {
      await expect(page.locator("#signin-email")).toBeVisible();
    },
  },
  {
    name: "register",
    path: "/register",
    ready: async (page) => {
      await expect(page.locator("#register-name")).toBeVisible();
    },
  },
  {
    name: "admin sign in",
    path: "/admin/sign-in",
    ready: async (page) => {
      await expect(page.locator("#admin-email")).toBeVisible();
    },
  },
  {
    name: "404 page",
    path: "/this-page-does-not-exist",
    ready: async (page) => {
      await expect(page.getByRole("heading", { level: 1 })).toContainText("This page tripped a breaker.");
    },
  },
];

test.describe("Accessibility: public pages (axe, WCAG 2.2 A/AA)", () => {
  for (const target of PUBLIC_A11Y_PAGES) {
    test(`${target.name} has no automated violations`, async ({ page }) => {
      await page.goto(target.path);
      await target.ready(page);
      await expectNoA11yViolations(page);
    });
  }

  test("mobile product Quick add buttons include their visible text in the accessible name", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("heading", { level: 1 }).waitFor();

    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= totalHeight; y += 600) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(80);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);

    const quickAdd = page.getByRole("button", { name: /^Quick add / });
    await expect(quickAdd.first()).toBeVisible();
    const buttons = await quickAdd.evaluateAll((elements) =>
      elements.map((element) => ({
        label: element.getAttribute("aria-label") ?? "",
        text: ((element instanceof HTMLElement ? element.innerText : element.textContent) || "")
          .replace(/\s+/g, " ")
          .trim(),
      })),
    );
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.text).toContain("Quick add");
      expect(button.label).toContain(button.text);
    }

    await expectNoA11yViolations(page);
  });

  test("mobile shipping table is keyboard-scrollable and has no automated violations", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/shipping-returns");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Shipping & returns");

    const tableRegion = page.getByRole("region", { name: "Available demo shipping methods" });
    await expect(tableRegion).toBeVisible();
    await tableRegion.focus();
    await expect(tableRegion).toBeFocused();
    await expectNoA11yViolations(page);
  });

  test("cart and checkout with an item have no automated violations", async ({ page }) => {
    await addPrimaryProductToCart(page);
    await page.goto("/cart");
    await expect(page.getByLabel("Promo code")).toBeVisible();
    await page.getByLabel("Promo code").fill("VOLT10");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await expect(page.getByText(/VOLT10 applied/)).toBeVisible();
    await expectNoA11yViolations(page);

    await page.getByRole("link", { name: "Proceed to checkout" }).click();
    await expect(page.locator("#customer-name")).toBeVisible();
    await expectNoA11yViolations(page);
  });
});

test.describe("Accessibility: account pages (axe, WCAG 2.2 A/AA)", () => {
  test.beforeEach(async ({ page }) => {
    await signInCustomer(page);
  });

  const accountPages: Array<{ name: string; path: string; ready: (page: Page) => Promise<void> }> = [
    {
      name: "overview",
      path: "/account",
      ready: async (page) => {
        await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();
      },
    },
    {
      name: "orders",
      path: "/account/orders",
      ready: async (page) => {
        await expect(page.getByRole("link", { name: "VE-10001" })).toBeVisible();
      },
    },
    {
      name: "order detail",
      path: "/account/orders/VE-10001",
      ready: async (page) => {
        await expect(page.getByRole("heading", { level: 2, name: "VE-10001" })).toBeVisible();
      },
    },
    {
      name: "addresses",
      path: "/account/addresses",
      ready: async (page) => {
        await expect(page.getByRole("heading", { name: "Saved addresses" })).toBeVisible();
      },
    },
    {
      name: "profile",
      path: "/account/profile",
      ready: async (page) => {
        await expect(page.locator("#profile-name")).toBeVisible();
      },
    },
  ];

  for (const target of accountPages) {
    test(`${target.name} has no automated violations`, async ({ page }) => {
      await page.goto(target.path);
      await target.ready(page);
      await expectNoA11yViolations(page);
    });
  }
});

test.describe("Accessibility: admin pages (axe, WCAG 2.2 A/AA)", () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page);
  });

  const adminPages: Array<{ name: string; path: string; ready: (page: Page) => Promise<void> }> = [
    {
      name: "dashboard",
      path: "/admin",
      ready: async (page) => {
        await expect(page.getByRole("heading", { level: 2, name: "Today at a glance" })).toBeVisible();
      },
    },
    {
      name: "products",
      path: "/admin/products",
      ready: async (page) => {
        await expect(page.getByRole("link", { name: "Add product" })).toBeVisible();
        await expect(page.locator('a[href^="/admin/products/prd_"]').first()).toBeVisible();
      },
    },
    {
      name: "new product form",
      path: "/admin/products/new",
      ready: async (page) => {
        await expect(page.locator("#product-name")).toBeVisible();
      },
    },
    {
      name: "edit product form",
      path: "/admin/products/prd_001/edit",
      ready: async (page) => {
        await expect(page.locator("#product-name")).not.toHaveValue("");
      },
    },
    {
      name: "orders",
      path: "/admin/orders",
      ready: async (page) => {
        await expect(page.getByRole("link", { name: "VE-10001" })).toBeVisible();
      },
    },
    {
      name: "order detail",
      path: "/admin/orders/VE-10001",
      ready: async (page) => {
        await expect(page.getByRole("group", { name: "Set order status" })).toBeVisible();
      },
    },
  ];

  for (const target of adminPages) {
    test(`${target.name} has no automated violations`, async ({ page }) => {
      await page.goto(target.path);
      await target.ready(page);
      await expectNoA11yViolations(page);
    });
  }
});
