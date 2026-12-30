import { chromium } from "@playwright/test";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const baseUrl = (process.env.SCREENSHOT_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const outputDir = path.resolve("docs", "screenshots");
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const PRODUCT_PATH = "/product/din-rail-miniature-circuit-breaker";

async function main() {
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const saved = [];

  const shot = async (page, name, options = {}) => {
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(options.settle ?? 450);
    const file = path.join(outputDir, `${name}.jpg`);
    await page.screenshot({
      path: file,
      fullPage: options.fullPage ?? false,
      type: "jpeg",
      quality: options.quality ?? 80,
    });
    const info = await stat(file);
    saved.push({ name: `${name}.jpg`, kb: Math.round(info.size / 1024) });
    console.log(`  saved ${name}.jpg (${Math.round(info.size / 1024)} KB)`);
  };

  const waitForToastsToClear = async (page) => {
    await page
      .waitForFunction(() => document.querySelectorAll('[role="status"]').length === 0, null, {
        timeout: 8000,
      })
      .catch(() => {});
  };

  try {
    console.log(`Capturing screenshots from ${baseUrl} into docs/screenshots/`);

    const desktop = await browser.newContext({
      viewport: DESKTOP,
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    });
    const page = await desktop.newPage();
    page.setDefaultTimeout(20_000);

    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" }).catch(() => {
      throw new Error(
        `Could not reach ${baseUrl}. Start the production server first: npm run build; npm run start`,
      );
    });
    await page.getByRole("heading", { level: 1 }).waitFor();
    await shot(page, "home");

    await page.goto(`${baseUrl}/shop`, { waitUntil: "networkidle" });
    await page.locator('a[href^="/product/"]').first().waitFor();
    await shot(page, "shop");

    await page.goto(`${baseUrl}${PRODUCT_PATH}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^Add to cart/ }).waitFor();
    await shot(page, "product");

    await page.getByRole("button", { name: /^Add to cart/ }).click();
    await page.getByRole("link", { name: "Cart, 1 item" }).waitFor();
    await page.goto(`${baseUrl}/cart`, { waitUntil: "networkidle" });
    await page.getByLabel("Promo code").waitFor();
    await waitForToastsToClear(page);
    await page.getByLabel("Promo code").fill("VOLT10");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await page.getByText(/VOLT10 applied/).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "cart");

    await page.getByRole("link", { name: "Proceed to checkout" }).click();
    await page.locator("#customer-name").waitFor();
    await page.locator("#customer-name").fill("Jordan Tester");
    await page.locator("#customer-email").fill("jordan.tester@example.com");
    await page.locator("#customer-phone").fill("(206) 555-0142");
    await page.locator("#shipping-full-name").fill("Jordan Tester");
    await page.locator("#shipping-phone").fill("(206) 555-0142");
    await page.locator("#shipping-street").fill("4000 Demo Electrical Way");
    await page.locator("#shipping-city").fill("Seattle");
    await page.locator("#shipping-state").fill("WA");
    await page.locator("#shipping-postal-code").fill("98109");
    await page.getByRole("radio", { name: /Express/ }).check();
    await page.locator("#customer-note").fill("Leave at the site office reception.");
    await shot(page, "checkout");

    await page.getByRole("button", { name: /Place demo order/ }).click();
    await page.waitForURL(/\/order-confirmation\?order=VE-[A-Z0-9-]+/);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "order-confirmation");

    await page.goto(`${baseUrl}/sign-in`, { waitUntil: "networkidle" });
    await page.locator("#signin-email").waitFor();
    await shot(page, "sign-in");
    await page.getByRole("button", { name: "Fill demo credentials" }).click();
    await page.locator("form").getByRole("button", { name: /^Sign in$/ }).click();
    await page.waitForURL(/\/account$/);
    await page.getByRole("heading", { name: /Welcome back/ }).first().waitFor();
    await waitForToastsToClear(page);
    await shot(page, "account-overview");

    await page.goto(`${baseUrl}/account/orders`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "VE-10001" }).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "account-orders");

    await page.goto(`${baseUrl}/admin/sign-in`, { waitUntil: "networkidle" });
    await page.locator("#admin-email").waitFor();
    await page.getByRole("button", { name: "Fill admin credentials" }).click();
    await page.getByRole("button", { name: "Sign in to admin" }).click();
    await page.waitForURL(/\/admin$/);
    await page.getByRole("heading", { level: 2, name: "Today at a glance" }).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "admin-dashboard");

    await page.goto(`${baseUrl}/admin/products`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "Add product" }).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "admin-products");

    await page.goto(`${baseUrl}/admin/products/new`, { waitUntil: "networkidle" });
    await page.locator("#product-name").waitFor();
    await shot(page, "admin-product-form");

    await page.goto(`${baseUrl}/admin/orders`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "VE-10001" }).waitFor();
    await waitForToastsToClear(page);
    await shot(page, "admin-orders");

    await page.goto(`${baseUrl}/admin/orders/VE-10002`, { waitUntil: "networkidle" });
    await page.getByRole("group", { name: "Set order status" }).waitFor();
    await shot(page, "admin-order-detail");

    const contentPages = [
      { name: "brands", path: "/brands", heading: "Eight specialist brands" },
      { name: "about", path: "/about", heading: "Built for the people" },
      { name: "faq", path: "/faq", heading: "Help & FAQ" },
      { name: "shipping-returns", path: "/shipping-returns", heading: "Shipping & returns" },
      { name: "image-credits", path: "/image-credits", heading: "Image credits" },
    ];

    for (const item of contentPages) {
      await page.goto(`${baseUrl}${item.path}`, { waitUntil: "networkidle" });
      await page.getByRole("heading", { level: 1 }).waitFor();
      await shot(page, item.name);
    }

    await desktop.close();

    const mobile = await browser.newContext({
      viewport: MOBILE,
      reducedMotion: "reduce",
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobile.newPage();
    mobilePage.setDefaultTimeout(20_000);

    await mobilePage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await mobilePage.getByRole("heading", { level: 1 }).waitFor();
    await shot(mobilePage, "mobile-home", { quality: 78 });

    await mobilePage.goto(`${baseUrl}/shop`, { waitUntil: "networkidle" });
    await mobilePage.locator('a[href^="/product/"]').first().waitFor();
    await shot(mobilePage, "mobile-shop", { quality: 78 });

    await mobilePage.goto(`${baseUrl}${PRODUCT_PATH}`, { waitUntil: "networkidle" });
    await mobilePage.getByRole("button", { name: /^Add to cart/ }).waitFor();
    await shot(mobilePage, "mobile-product", { quality: 78 });

    await mobile.close();

    const totalKb = saved.reduce((sum, item) => sum + item.kb, 0);
    console.log(`Done. ${saved.length} screenshots saved to docs/screenshots/ (${Math.round(totalKb / 1024)} MB total).`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
