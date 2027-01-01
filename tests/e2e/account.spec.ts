import { expect, test } from "@playwright/test";
import { PRIMARY_PRODUCT, readPersistedState, signInCustomer } from "./helpers";

test.describe("Customer accounts", () => {
  test("protected route prompts sign-in, returns to orders, then edits profile and signs out", async ({
    page,
  }) => {
    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { name: "Sign in to view your account" })).toBeVisible();
    await expect(page.getByText("demo@voltedge.example").first()).toBeVisible();

    await page.locator("#main-content").getByRole("link", { name: /^Sign in$/ }).click();
    await expect(page).toHaveURL(/\/sign-in\?redirect=%2Faccount%2Forders$/);
    await page.getByRole("button", { name: "Fill demo credentials" }).click();
    await page.locator("form").getByRole("button", { name: /^Sign in$/ }).click();

    await expect(page).toHaveURL(/\/account\/orders$/);
    await expect(page.getByRole("heading", { level: 2, name: "4 orders" })).toBeVisible();
    await expect(page.getByRole("link", { name: "VE-10001" })).toBeVisible();

    await page.getByRole("link", { name: "VE-10001" }).click();
    await expect(page).toHaveURL(/\/account\/orders\/VE-10001$/);
    await expect(page.getByRole("heading", { level: 2, name: "VE-10001" })).toBeVisible();
    await expect(page.getByText("Seeded sample order", { exact: true })).toBeVisible();
    await expect(page.getByText("Delivered").first()).toBeVisible();

    const accountNav = page.getByRole("navigation", { name: "Account navigation" });

    await accountNav.getByRole("link", { name: "Addresses" }).click();
    await expect(page).toHaveURL(/\/account\/addresses$/);
    await expect(page.getByRole("heading", { name: "Saved addresses" })).toBeVisible();
    await expect(page.getByText("Home", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Warehouse", { exact: true }).first()).toBeVisible();

    await accountNav.getByRole("link", { name: "Profile & security" }).click();
    await expect(page).toHaveURL(/\/account\/profile$/);
    await expect(page.locator("#profile-name")).toHaveValue("Alex Morgan");
    await page.locator("#profile-name").fill("Alexandra Morgan");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile updated")).toBeVisible();

    let state = await readPersistedState(page);
    expect(state.users.find((user) => user.id === "usr_demo")?.name).toBe("Alexandra Morgan");

    await page.goto("/account");
    await expect(page.getByRole("heading", { level: 2, name: "Welcome back, Alexandra." })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/$/);
    state = await readPersistedState(page);
    expect(state.sessionUserId).toBeNull();
  });

  test("visitor can register a local account, sign out, sign back in and see an empty order history", async ({
    page,
  }) => {
    await page.goto("/register");
    await page.locator("#register-name").fill("Taylor Rivera");
    await page.locator("#register-email").fill("taylor.rivera@example.com");
    await page.locator("#register-phone").fill("(206) 555-0199");
    await page.locator("#register-password").fill("VoltDemo2026!");
    await page.locator("#register-confirm-password").fill("VoltDemo2026!");
    await page.getByRole("button", { name: "Create local account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { level: 2, name: "Welcome back, Taylor." })).toBeVisible();

    let state = await readPersistedState(page);
    const created = state.users.find((user) => user.email === "taylor.rivera@example.com");
    expect(created?.name).toBe("Taylor Rivera");
    expect(state.sessionUserId).toBe(created?.id);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/sign-in");
    await page.locator("#signin-email").fill("taylor.rivera@example.com");
    await page.locator("#signin-password").fill("VoltDemo2026!");
    await page.locator("form").getByRole("button", { name: /^Sign in$/ }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { level: 2, name: "Welcome back, Taylor." })).toBeVisible();

    state = await readPersistedState(page);
    expect(state.users.filter((user) => user.email === "taylor.rivera@example.com")).toHaveLength(1);

    await page.goto("/account/orders");
    await expect(page.getByText("No demo orders yet")).toBeVisible();
  });

  test("mobile account summary shows the complete total spent value", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await signInCustomer(page);

    const totalSpent = page
      .getByText("Total spent", { exact: true })
      .locator("xpath=../../p[1]");
    await expect(totalSpent).toHaveText("$638.37");

    const metrics = await totalSpent.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return {
        lineCount: range.getClientRects().length,
        textWidth: range.getBoundingClientRect().width,
        boxWidth: element.getBoundingClientRect().width,
      };
    });
    expect(metrics.lineCount, "Total spent should stay on one line").toBe(1);
    expect(metrics.textWidth, "Total spent should not be clipped or ellipsized").toBeLessThanOrEqual(
      metrics.boxWidth + 1,
    );
  });

  test("demo user session is independent from the admin session", async ({ page }) => {
    await signInCustomer(page);
    const state = await readPersistedState(page);
    expect(state.sessionUserId).toBe("usr_demo");
    expect(state.adminSession).toBe(false);

    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Admin sign-in required" })).toBeVisible();
  });
});

test.describe("Product availability guard", () => {
  test("out-of-stock product cannot be added to cart", async ({ page }) => {
    await page.goto("/product/right-angle-gear-motor");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Right-Angle Gear Motor/);
    await expect(page.getByText("This item is out of stock.")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Add to cart/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Cart" })).toBeVisible();

    const raw = await page.evaluate(() => window.localStorage.getItem("voltedge-demo-v1"));
    const state = raw ? (JSON.parse(raw) as { state: { cart: { items: unknown[] } } }).state : null;
    if (state) expect(state.cart.items).toHaveLength(0);
  });

  test("seed product list still exposes the primary product", async ({ page }) => {
    await page.goto(`/product/${PRIMARY_PRODUCT.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(PRIMARY_PRODUCT.name);
    await expect(page.getByText(`SKU: ${PRIMARY_PRODUCT.sku}`).first()).toBeVisible();
  });
});
