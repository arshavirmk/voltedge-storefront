import { expect, test } from "@playwright/test";
import { readPersistedState, signInAdmin } from "./helpers";

test.describe("Admin demo", () => {
  test("admin routes are guarded and the dashboard unlocks with demo credentials", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Admin sign-in required" })).toBeVisible();
    await page.getByRole("link", { name: /Go to admin sign-in/ }).click();
    await expect(page).toHaveURL(/\/admin\/sign-in\?redirect=%2Fadmin$/);

    await page.getByRole("button", { name: "Fill admin credentials" }).click();
    await page.getByRole("button", { name: "Sign in to admin" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { level: 2, name: "Today at a glance" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Admin navigation" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Add product" })).toBeVisible();

    const state = await readPersistedState(page);
    expect(state.adminSession).toBe(true);
    expect(state.sessionUserId).toBeNull();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/sign-in$/);

    await page.goto("/admin/products");
    await expect(page.getByRole("heading", { name: "Admin sign-in required" })).toBeVisible();
  });

  test("admin can create, edit, view on the storefront and delete a product", async ({ page }) => {
    const productName = "E2E Load Center 12-Way";
    const productSku = "E2E-LC12";
    const productSlug = "e2e-load-center-12-way";

    await signInAdmin(page, "/admin/products");
    await expect(page.getByRole("heading", { level: 2, name: "Products" })).toBeVisible();

    await page.getByRole("link", { name: "Add product" }).click();
    await expect(page).toHaveURL(/\/admin\/products\/new$/);

    await page.locator("#product-name").fill(productName);
    await page.locator("#product-category").selectOption("power-distribution");
    await page.locator("#product-brand").selectOption("voltedge-pro");
    await page.locator("#product-sku").fill(productSku);
    await page
      .locator("#product-short-description")
      .fill("Compact 12-way load center for residential and light commercial panels.");
    await page
      .locator("#product-description")
      .fill(
        "Engineered for tidy, serviceable power distribution, this 12-way load center combines a powder-coated steel enclosure with tin-plated copper busbars and a clear circuit directory for fast installation and inspection.",
      );
    await page
      .locator("#product-features")
      .fill("Tin-plated copper busbar\nPowder-coated steel enclosure\n12 pole spaces with labeled directory");
    await page
      .locator("#product-specs")
      .fill("Ways: 12\nRated voltage: 120/240 V AC\nMounting: Surface or flush");
    await page.locator("#product-tags").fill("load center, panel, distribution");
    await page.locator("#product-price").fill("129.50");
    await page.locator("#product-compare-at-price").fill("149.50");
    await page.locator("#product-stock").fill("12");

    await page.getByRole("button", { name: "Choose from image library" }).click();
    const picker = page.getByRole("dialog");
    await expect(picker.getByRole("heading", { name: "Choose a product image" })).toBeVisible();
    await picker.locator('button[aria-pressed]').first().click();
    await expect(picker).toHaveCount(0);

    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);

    const createdRow = page.locator("tbody tr").filter({ hasText: productSku });
    await expect(createdRow).toBeVisible();
    await expect(createdRow).toContainText(productName);

    let state = await readPersistedState(page);
    const created = state.products.find((product) => product.sku === productSku);
    expect(created, "new product should be persisted").toBeTruthy();
    expect(created?.slug).toBe(productSlug);
    expect(created?.category).toBe("power-distribution");
    expect(created?.brand).toBe("voltedge-pro");
    expect(created?.priceCents).toBe(12950);
    expect(created?.compareAtPriceCents).toBe(14950);
    expect(created?.stock).toBe(12);
    expect(created?.images[0]?.src).toMatch(/^\/images\/(library|products)\/.+\.(jpg|jpeg|png|webp)$/);

    await createdRow.getByRole("link", { name: "Edit" }).click();
    await expect(page).toHaveURL(/\/admin\/products\/prd_[^/]+\/edit$/);
    await expect(page.locator("#product-price")).toHaveValue("129.50");
    await expect(page.locator("#product-name")).toHaveValue(productName);

    await page.locator("#product-price").fill("139.95");
    await page.locator("#product-stock").fill("7");
    await page.getByRole("button", { name: "Save product changes" }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);

    const editedRow = page.locator("tbody tr").filter({ hasText: productSku });
    await expect(editedRow).toContainText("$139.95");

    state = await readPersistedState(page);
    const edited = state.products.find((product) => product.sku === productSku);
    expect(edited?.priceCents).toBe(13995);
    expect(edited?.stock).toBe(7);

    await page.goto(`/product/${productSlug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(productName);
    await expect(page.getByText("$139.95").first()).toBeVisible();
    await expect(page.getByText(`SKU: ${productSku}`).first()).toBeVisible();

    await page.goto("/admin/products");
    const rowToDelete = page.locator("tbody tr").filter({ hasText: productSku });
    await expect(rowToDelete).toBeVisible();
    await rowToDelete.getByRole("button", { name: `Delete ${productName}` }).click();
    const deleteDialog = page.getByRole("dialog");
    await expect(deleteDialog.getByRole("heading", { name: "Delete product?" })).toBeVisible();
    await deleteDialog.getByRole("button", { name: "Delete product" }).click();
    await expect(deleteDialog).toHaveCount(0);

    await expect(page.locator("tbody tr").filter({ hasText: productSku })).toHaveCount(0);
    state = await readPersistedState(page);
    expect(state.products.some((product) => product.sku === productSku)).toBe(false);
    expect(state.products.length).toBe(28);
  });

  test("admin can change an order status without touching stock", async ({ page }) => {
    await signInAdmin(page, "/admin/orders");
    await expect(page.getByRole("heading", { level: 2, name: "Orders" })).toBeVisible();
    await expect(page.getByRole("link", { name: "VE-10001" })).toBeVisible();

    await page.getByRole("link", { name: "VE-10001" }).click();
    await expect(page).toHaveURL(/\/admin\/orders\/VE-10001$/);
    await expect(page.getByRole("heading", { level: 2, name: "VE-10001" })).toBeVisible();

    const statusGroup = page.getByRole("group", { name: "Set order status" });
    await expect(statusGroup.getByRole("button", { name: /Delivered \(current status\)/ })).toBeDisabled();
    await expect(statusGroup.getByRole("button", { name: "Delivered", exact: true })).toHaveCount(0);

    await statusGroup.getByRole("button", { name: "Packed", exact: true }).click();
    await expect(statusGroup.getByRole("button", { name: /Packed \(current status\)/ })).toBeDisabled();
    await expect(page.getByText("Current status: Packed.")).toBeVisible();

    const state = await readPersistedState(page);
    expect(state.orders.find((order) => order.orderNumber === "VE-10001")?.status).toBe("Packed");
    expect(state.products.find((product) => product.id === "prd_001")?.stock).toBe(140);

    await page.reload();
    await expect(statusGroup.getByRole("button", { name: /Packed \(current status\)/ })).toBeDisabled();

    await page.goto("/admin/orders");
    await page.getByLabel("Search orders").fill("VE-10005");
    await expect(page.getByRole("link", { name: "VE-10005" })).toBeVisible();
    await expect(page.getByRole("link", { name: "VE-10001" })).toHaveCount(0);

    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 2, name: "Today at a glance" })).toBeVisible();
  });

  test("admin product form shows field-level validation errors", async ({ page }) => {
    await signInAdmin(page, "/admin/products/new");
    await page.getByRole("button", { name: "Create product" }).click();

    await expect(page.getByText("Product name must be at least 3 characters.")).toBeVisible();
    await expect(page.getByText("Short description must be at least 20 characters.")).toBeVisible();
    await expect(page.getByText("Description must be at least 40 characters.")).toBeVisible();
    await expect(page.getByText("Add at least one feature, one per line.")).toBeVisible();
    await expect(page.getByText("Enter a price.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/products\/new$/);

    await page.locator("#product-name").fill("A");
    await page.locator("#product-sku").fill("bad sku!");
    await page.locator("#product-price").fill("-5");
    await page.locator("#product-stock").fill("1.5");
    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page.getByText("Product name must be at least 3 characters.")).toBeVisible();
    await expect(page.getByText(/Use 3.24 uppercase letters, numbers, or hyphens\./)).toBeVisible();
    await expect(page.getByText("Stock must be a whole number of 0 or more.")).toBeVisible();
    await expect(page.getByText("Enter a price greater than $0.00 (up to 2 decimals).")).toBeVisible();
  });
});
