import { expect, test } from "@playwright/test";
import {
  PRIMARY_PRODUCT,
  addPrimaryProductToCart,
  readPersistedState,
} from "./helpers";

test.describe("Storefront browsing", () => {
  test("homepage renders the hero, navigation, categories and featured products", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/VoltEdge/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("The current");
    await expect(heading).toContainText("standard.");

    const primaryNav = page.getByRole("navigation", { name: "Primary" });
    await expect(primaryNav).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "Shop" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "Brands" })).toBeVisible();

    const main = page.locator("#main-content");
    await expect(main.locator('a[href="/categories/circuit-protection"]').first()).toBeVisible();
    await expect(main.locator('a[href^="/product/"]').first()).toBeVisible();
  });

  test("catalog search updates the URL and noindexes the filtered view", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Shop all electrical supplies");
    await expect(page.locator('a[href^="/product/"]').first()).toBeVisible();

    const baselineRobots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(baselineRobots ?? "").not.toContain("noindex");

    await page.getByLabel("Search the catalog").fill(PRIMARY_PRODUCT.sku);
    await page.getByRole("search").getByRole("button", { name: "Search" }).click();

    await expect(page).toHaveURL(/[?&]q=BP-MCB1P20/);
    await expect(page.getByRole("status").filter({ hasText: "product" })).toContainText("of 1 product");
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots ?? "").toContain("noindex");
    await expect(page.locator('a[href="/shop"]').first()).toBeVisible();

    await page.locator(`a[href="/product/${PRIMARY_PRODUCT.slug}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`/product/${PRIMARY_PRODUCT.slug}$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText(PRIMARY_PRODUCT.name);
  });

  test("product detail adds to cart and cart applies a promo code", async ({ page }) => {
    await addPrimaryProductToCart(page);

    await page.goto("/cart");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your cart");
    await expect(page.getByRole("link", { name: new RegExp(PRIMARY_PRODUCT.name) }).first()).toBeVisible();

    const discount = page.getByLabel("Promo code");
    await discount.fill("volt10");
    await page.getByRole("button", { name: "Apply", exact: true }).click();

    await expect(page.getByText(/VOLT10 applied/)).toBeVisible();
    await expect(page.getByText(/Discount \(VOLT10\)/)).toBeVisible();

    const state = await readPersistedState(page);
    expect(state.cart.discountCode).toBe("VOLT10");
    expect(state.cart.items).toEqual([{ productId: "prd_001", quantity: 1 }]);
  });

  test("quantity stepper updates line quantity and persists it", async ({ page }) => {
    await addPrimaryProductToCart(page);
    await page.goto("/cart");

    const increase = page.getByRole("button", { name: new RegExp(`Increase quantity of ${PRIMARY_PRODUCT.name}`) });
    await increase.click();
    await expect(page.getByLabel(`Quantity: 2`)).toBeVisible();

    const state = await readPersistedState(page);
    expect(state.cart.items).toEqual([{ productId: "prd_001", quantity: 2 }]);
  });

  test("unknown routes render the branded 404 page", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("This page tripped a breaker.");
    await expect(page.getByRole("link", { name: /Browse the shop/i }).first()).toBeVisible();
  });
});
