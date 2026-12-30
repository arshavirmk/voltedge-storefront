import { expect, test } from "@playwright/test";
import {
  addPrimaryProductToCart,
  fillCheckoutContactAndAddress,
  readPersistedState,
  signInCustomer,
} from "./helpers";

test.describe("Demo checkout", () => {
  test("guest can apply a promo, choose express shipping and place a demo order", async ({ page }) => {
    await addPrimaryProductToCart(page);

    await page.goto("/cart");
    await page.getByLabel("Promo code").fill("VOLT10");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await expect(page.getByText(/VOLT10 applied/)).toBeVisible();

    await page.getByRole("link", { name: "Proceed to checkout" }).click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Demo checkout");

    await fillCheckoutContactAndAddress(page, { email: "jordan.tester@example.com" });
    await page.getByRole("radio", { name: /Express/ }).check();
    await page.locator("#customer-note").fill("Leave at the site office reception.");

    await page.getByRole("button", { name: /Place demo order/ }).click();

    await expect(page).toHaveURL(/\/order-confirmation\?order=VE-[A-Z0-9-]+/);
    const orderNumber = new URL(page.url()).searchParams.get("order");
    expect(orderNumber).toMatch(/^VE-[0-9]{6}-[A-Z0-9]+$/);

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your demo order is in.");
    await expect(page.getByText(orderNumber as string).first()).toBeVisible();

    const state = await readPersistedState(page);
    const order = state.orders.find((candidate) => candidate.orderNumber === orderNumber);
    expect(order, "placed order should be persisted").toBeTruthy();
    expect(order?.status).toBe("Processing");
    expect(order?.shippingMethod).toBe("express");
    expect(order?.discountCode).toBe("VOLT10");
    expect(order?.userId).toBeNull();
    expect(order?.customer.email).toBe("jordan.tester@example.com");
    expect(order?.totalCents).toBe(6801);
    expect(state.cart.items).toEqual([]);
    expect(state.cart.discountCode).toBeNull();
    expect(state.lastOrderId).toBe(orderNumber);

    const product = state.products.find((candidate) => candidate.id === "prd_001");
    expect(product?.stock).toBe(139);
  });

  test("signed-in customer checks out with a saved address and sees the order in account history", async ({
    page,
  }) => {
    await signInCustomer(page);
    await addPrimaryProductToCart(page);

    await page.goto("/checkout");
    await expect(page.locator("#customer-name")).toHaveValue("Alex Morgan");
    await expect(page.locator("#customer-email")).toHaveValue("demo@voltedge.example");

    const warehouse = page.getByRole("button", { name: /Warehouse/ });
    await expect(warehouse).toBeVisible();
    await warehouse.click();
    await expect(warehouse).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /Place demo order/ }).click();
    await expect(page).toHaveURL(/\/order-confirmation\?order=VE-[A-Z0-9-]+/);
    const orderNumber = new URL(page.url()).searchParams.get("order") as string;

    const state = await readPersistedState(page);
    const order = state.orders.find((candidate) => candidate.orderNumber === orderNumber);
    expect(order?.userId).toBe("usr_demo");
    expect(order?.shippingMethod).toBe("standard");
    expect(order?.customer.email).toBe("demo@voltedge.example");

    await page.goto("/account/orders");
    await expect(page.getByRole("link", { name: orderNumber })).toBeVisible();
    await page.getByRole("link", { name: orderNumber }).click();
    await expect(page).toHaveURL(new RegExp(`/account/orders/${orderNumber}$`));
    await expect(page.getByRole("heading", { name: orderNumber, level: 2 })).toBeVisible();
    await expect(page.getByText("Placed in this browser")).toBeVisible();
    await expect(page.getByText(/Processing/).first()).toBeVisible();
  });

  test("order confirmation without an order id shows the empty state", async ({ page }) => {
    await page.goto("/order-confirmation");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("We couldn’t find that order");
    await expect(page.getByRole("link", { name: /Browse the shop/i })).toBeVisible();
  });
});
