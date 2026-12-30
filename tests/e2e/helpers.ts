import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const STORAGE_KEY = "voltedge-demo-v1";

export const DEMO_CUSTOMER = {
  email: "demo@voltedge.example",
  password: "VoltDemo2026!",
  name: "Alex Morgan",
};

export const DEMO_ADMIN = {
  email: "admin@voltedge.example",
  password: "AdminDemo2026!",
};

export const PRIMARY_PRODUCT = {
  slug: "din-rail-miniature-circuit-breaker",
  name: "DIN-Rail Miniature Circuit Breaker, 1-Pole 20A",
  sku: "BP-MCB1P20",
};

export interface PersistedState {
  adminSession: boolean;
  sessionUserId: string | null;
  cart: {
    items: Array<{ productId: string; quantity: number }>;
    discountCode: string | null;
  };
  orders: Array<{
    orderNumber: string;
    status: string;
    totalCents: number;
    userId: string | null;
    shippingMethod: string;
    discountCode: string | null;
    customer: { name: string; email: string };
    items: Array<{ productId: string; quantity: number }>;
  }>;
  products: Array<{
    id: string;
    slug: string;
    name: string;
    sku: string;
    category: string;
    brand: string;
    priceCents: number;
    compareAtPriceCents: number | null;
    stock: number;
    images: Array<{ src: string; alt: string; label: string }>;
  }>;
  users: Array<{ id: string; name: string; email: string }>;
  lastOrderId: string | null;
}

export async function addPrimaryProductToCart(page: Page) {
  await page.goto(`/product/${PRIMARY_PRODUCT.slug}`);
  await page.getByRole("button", { name: /^Add to cart/ }).click();
  await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();
}

export async function fillCheckoutContactAndAddress(
  page: Page,
  overrides: { email?: string; name?: string } = {},
) {
  const name = overrides.name ?? "Jordan Tester";
  await page.locator("#customer-name").fill(name);
  await page.locator("#customer-email").fill(overrides.email ?? "jordan.tester@example.com");
  await page.locator("#customer-phone").fill("(206) 555-0142");
  await page.locator("#shipping-full-name").fill(name);
  await page.locator("#shipping-phone").fill("(206) 555-0142");
  await page.locator("#shipping-street").fill("4000 Demo Electrical Way");
  await page.locator("#shipping-city").fill("Seattle");
  await page.locator("#shipping-state").fill("WA");
  await page.locator("#shipping-postal-code").fill("98109");
}

export async function signInCustomer(page: Page, redirect = "/account") {
  await page.goto(`/sign-in?redirect=${encodeURIComponent(redirect)}`);
  await page.getByRole("button", { name: "Fill demo credentials" }).click();
  await page.locator("form").getByRole("button", { name: /^Sign in$/ }).click();
  await expect(page).toHaveURL(new RegExp(`${redirect}$`));
}

export async function signInAdmin(page: Page, redirect = "/admin") {
  await page.goto(`/admin/sign-in?redirect=${encodeURIComponent(redirect)}`);
  await page.getByRole("button", { name: "Fill admin credentials" }).click();
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page).toHaveURL(new RegExp(`${redirect}$`));
}

export async function readPersistedState(page: Page): Promise<PersistedState> {
  const raw = await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY);
  expect(raw, "demo store should be persisted in localStorage").not.toBeNull();
  const parsed = JSON.parse(raw as string) as { state: PersistedState };
  return parsed.state;
}

export async function expectNoA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
    .analyze();
  const summary = results.violations
    .map((violation) => {
      const targets = violation.nodes
        .slice(0, 4)
        .map((node) => node.target.join(" "))
        .join(" | ");
      return `- ${violation.id} [${violation.impact ?? "unknown"}] ${violation.help} -> ${targets}`;
    })
    .join("\n");
  expect(results.violations, `Accessibility violations:\n${summary}`).toEqual([]);
}
