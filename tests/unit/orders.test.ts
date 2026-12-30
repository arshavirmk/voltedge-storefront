import { describe, expect, it } from "vitest";
import { SEED_PRODUCTS } from "@/data/products";
import { createSeedOrders } from "@/data/seed-orders";
import { DEMO_EMAIL, DEMO_USER_ID } from "@/data/users";
import {
  ORDER_STATUSES,
  applyOrderStatus,
  buildOrder,
  computeOrderMetrics,
  getAccountOrders,
  getOrderByNumber,
  isOrderStatus,
  type OrderBuildInput,
} from "@/lib/orders";
import { computePricing, MAX_LINE_QUANTITY } from "@/lib/pricing";

const product = (slug: string) => {
  const found = SEED_PRODUCTS.find((entry) => entry.slug === slug);
  if (!found) throw new Error(`Missing product fixture: ${slug}`);
  return found;
};

const mcb = product("din-rail-miniature-circuit-breaker");
const smartSwitch = product("lumatouch-smart-light-switch");
const gearMotor = product("right-angle-gear-motor");
const inverter = product("hybrid-solar-inverter-5kw");

function validInput(overrides: Partial<OrderBuildInput> = {}): OrderBuildInput {
  return {
    items: [{ productId: mcb.id, quantity: 2 }],
    discountCode: null,
    userId: null,
    customer: {
      name: "Casey Rivera",
      email: "Casey.Rivera@Example.com",
      phone: "(206) 555-0101",
    },
    shippingAddress: {
      fullName: "Casey Rivera",
      phone: "(206) 555-0101",
      street: "1200 Test Avenue",
      city: "Seattle",
      state: "WA",
      postalCode: "98101",
      country: "United States",
    },
    shippingMethod: "standard",
    ...overrides,
  };
}

const NOW = new Date("2026-12-29T18:00:00.000Z");

describe("order building", () => {
  it("creates a complete order snapshot and totals from pricing rules", () => {
    const input = validInput();
    const result = buildOrder(input, SEED_PRODUCTS, ["VE-999999-AAAA"], NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { order } = result;
    expect(order.orderNumber).toMatch(/^VE-261229-[A-Z2-9]{4}$/);
    expect(order.id).toBe(order.orderNumber);
    expect(order.orderNumber).not.toBe("VE-999999-AAAA");
    expect(order.userId).toBeNull();
    expect(order.customer.email).toBe("casey.rivera@example.com");
    expect(order.status).toBe("Processing");
    expect(order.isSample).toBe(false);
    expect(order.placedAt).toBe(NOW.toISOString());
    expect(order.statusHistory).toHaveLength(1);
    expect(order.statusHistory[0].status).toBe("Processing");
    expect(order.items).toEqual([
      {
        productId: mcb.id,
        name: mcb.name,
        slug: mcb.slug,
        sku: mcb.sku,
        brand: mcb.brand,
        image: mcb.images[0].src,
        unitPriceCents: 1850,
        compareAtPriceCents: 2200,
        quantity: 2,
        lineTotalCents: 3700,
      },
    ]);
    const totals = computePricing(
      [{ productId: mcb.id, quantity: 2 }],
      SEED_PRODUCTS,
      null,
      "standard",
    );
    expect(order.merchandiseSubtotalCents).toBe(totals.merchandiseSubtotalCents);
    expect(order.taxCents).toBe(totals.taxCents);
    expect(order.shippingCents).toBe(2499);
    expect(order.totalCents).toBe(totals.totalCents);
    expect(order.itemCount).toBe(2);
    expect(order.discountCents).toBe(0);
    expect(order.discountCode).toBeNull();
  });

  it("links signed-in orders to the user and applies valid discounts", () => {
    const result = buildOrder(
      validInput({
        items: [{ productId: inverter.id, quantity: 1 }],
        discountCode: "POWER25",
        userId: DEMO_USER_ID,
        shippingMethod: "express",
        customerNote: "  Leave with the site office.  ",
      }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.order.userId).toBe(DEMO_USER_ID);
    expect(result.order.discountCode).toBe("POWER25");
    expect(result.order.discountCents).toBe(2500);
    expect(result.order.shippingCents).toBe(4999);
    expect(result.order.totalCents).toBe(129500 - 2500 + 4999 + Math.round(127000 * 0.0825));
    expect(result.order.customerNote).toBe("Leave with the site office.");
    expect(result.order.shippingLabel).toBe("Express");
  });

  it("rejects empty, missing and unpurchasable carts", () => {
    const empty = buildOrder(validInput({ items: [] }), SEED_PRODUCTS, [], NOW);
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.errors.items).toContain("cart is empty");

    const missing = buildOrder(
      validInput({ items: [{ productId: "prd_missing", quantity: 1 }] }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.errors.items).toContain("no longer available");

    const outOfStock = buildOrder(
      validInput({ items: [{ productId: gearMotor.id, quantity: 1 }] }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(outOfStock.ok).toBe(false);
    if (!outOfStock.ok) expect(outOfStock.errors.items).toContain("out of stock");

    const tooMany = buildOrder(
      validInput({ items: [{ productId: smartSwitch.id, quantity: 6 }] }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) expect(tooMany.errors.items).toContain("only 5 units are in stock");

    const aggregated = buildOrder(
      validInput({
        items: [
          { productId: smartSwitch.id, quantity: 3 },
          { productId: smartSwitch.id, quantity: 3 },
        ],
      }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(aggregated.ok).toBe(false);
    if (!aggregated.ok) expect(aggregated.errors.items).toContain("only 5 units are in stock");

    const beyondLimit = buildOrder(
      validInput({ items: [{ productId: mcb.id, quantity: MAX_LINE_QUANTITY + 1 }] }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(beyondLimit.ok).toBe(false);
    if (!beyondLimit.ok) expect(beyondLimit.errors.items).toContain(`maximum ${MAX_LINE_QUANTITY}`);

    const zero = buildOrder(
      validInput({ items: [{ productId: mcb.id, quantity: 0 }] }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(zero.ok).toBe(false);
  });

  it("validates contact and shipping fields", () => {
    const result = buildOrder(
      validInput({
        customer: { name: " ", email: "not-an-email", phone: "" },
        shippingAddress: {
          fullName: "",
          phone: "",
          street: "x",
          city: "",
          state: "",
          postalCode: "",
          country: "",
        },
      }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors["customer.name"]).toBeDefined();
    expect(result.errors["customer.email"]).toBeDefined();
    expect(result.errors["customer.phone"]).toBeDefined();
    expect(result.errors["shipping.fullName"]).toBeDefined();
    expect(result.errors["shipping.street"]).toBeDefined();
    expect(result.errors["shipping.postalCode"]).toBeDefined();
  });

  it("rejects invalid or ineligible discount codes", () => {
    const invalid = buildOrder(
      validInput({ discountCode: "BOGUS" }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.errors.discount).toContain("not recognized");

    const belowMinimum = buildOrder(
      validInput({ discountCode: "POWER25" }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(belowMinimum.ok).toBe(false);
    if (!belowMinimum.ok) expect(belowMinimum.errors.discount).toContain("$200.00");
  });

  it("allows FREESHIP on standard shipping at low subtotals", () => {
    const result = buildOrder(
      validInput({ discountCode: "FREESHIP" }),
      SEED_PRODUCTS,
      [],
      NOW,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.order.shippingCents).toBe(0);
    expect(result.order.discountCents).toBe(0);
    expect(result.order.discountCode).toBe("FREESHIP");
    expect(result.order.totalCents).toBe(3700 + Math.round(3700 * 0.0825));
  });
});

describe("order status updates", () => {
  it("appends a history event immutably", () => {
    const built = buildOrder(validInput(), SEED_PRODUCTS, [], NOW);
    expect(built.ok).toBe(true);
    if (!built.ok) return;
    const original = built.order;
    const later = new Date("2026-12-30T09:00:00.000Z");
    const updated = applyOrderStatus(original, "Packed", later);
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.order.status).toBe("Packed");
    expect(updated.order.statusHistory).toHaveLength(2);
    expect(updated.order.statusHistory[1]).toMatchObject({ status: "Packed", at: later.toISOString() });
    expect(original.status).toBe("Processing");
    expect(original.statusHistory).toHaveLength(1);
  });

  it("rejects same, unknown and missing statuses", () => {
    const built = buildOrder(validInput(), SEED_PRODUCTS, [], NOW);
    expect(built.ok).toBe(true);
    if (!built.ok) return;
    const same = applyOrderStatus(built.order, "Processing", NOW);
    expect(same.ok).toBe(false);
    if (!same.ok) expect(same.message).toContain("already marked");
    const unknown = applyOrderStatus(built.order, "Teleported" as never, NOW);
    expect(unknown.ok).toBe(false);
    expect(isOrderStatus("Shipped")).toBe(true);
    expect(isOrderStatus("teleported")).toBe(false);
    expect(ORDER_STATUSES).toEqual(["Processing", "Packed", "Shipped", "Delivered", "Cancelled"]);
  });
});

describe("seeded sample orders and metrics", () => {
  const seeded = createSeedOrders(SEED_PRODUCTS, NOW);

  it("seeds twelve coherent sample orders with demo history", () => {
    expect(seeded).toHaveLength(12);
    expect(seeded.every((order) => order.isSample)).toBe(true);
    expect(seeded.map((order) => order.orderNumber)).toEqual(
      Array.from({ length: 12 }, (_, index) => `VE-${10001 + index}`),
    );
    const counts = seeded.reduce<Record<string, number>>((acc, order) => {
      acc[order.status] = (acc[order.status] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({
      Delivered: 5,
      Shipped: 3,
      Packed: 1,
      Processing: 1,
      Cancelled: 2,
    });
    for (const order of seeded) {
      expect(order.statusHistory.at(-1)?.status).toBe(order.status);
      expect(order.statusHistory.every((event) => new Date(event.at).getTime() <= NOW.getTime())).toBe(true);
      expect(order.totalCents).toBe(
        order.merchandiseSubtotalCents - order.discountCents + order.shippingCents + order.taxCents,
      );
      expect(getOrderByNumber(seeded, order.orderNumber)?.id).toBe(order.id);
    }
  });

  it("shows demo-user orders in account history and links matching guest orders", () => {
    const demoOrders = getAccountOrders(seeded, { id: DEMO_USER_ID, email: DEMO_EMAIL });
    expect(demoOrders).toHaveLength(4);
    expect(demoOrders.every((order) => order.userId === DEMO_USER_ID)).toBe(true);
    expect(demoOrders.map((order) => order.placedAt)).toEqual(
      [...demoOrders.map((order) => order.placedAt)].sort().reverse(),
    );

    const guest = buildOrder(validInput(), SEED_PRODUCTS, [], NOW);
    expect(guest.ok).toBe(true);
    if (!guest.ok) return;
    const withGuest = [...seeded, guest.order];
    const linked = getAccountOrders(withGuest, { id: "usr_other", email: "casey.rivera@example.com" });
    expect(linked).toHaveLength(1);
    expect(linked[0].orderNumber).toBe(guest.order.orderNumber);
    expect(getAccountOrders(withGuest, { id: "usr_other", email: "someone@example.com" })).toHaveLength(0);
  });

  it("computes dashboard metrics excluding cancelled orders from revenue", () => {
    const metrics = computeOrderMetrics(seeded, SEED_PRODUCTS, NOW);
    const nonCancelled = seeded.filter((order) => order.status !== "Cancelled");
    const revenue = nonCancelled.reduce((sum, order) => sum + order.totalCents, 0);
    expect(metrics.orderCount).toBe(10);
    expect(metrics.revenueCents).toBe(revenue);
    expect(metrics.averageOrderValueCents).toBe(Math.round(revenue / 10));
    expect(metrics.unitsSold).toBe(nonCancelled.reduce((sum, order) => sum + order.itemCount, 0));
    expect(metrics.activeOrders).toBe(5);
    expect(metrics.deliveredOrders).toBe(5);
    expect(metrics.cancelledOrders).toBe(2);
    expect(metrics.statusCounts.Processing).toBe(1);
    expect(metrics.statusCounts.Packed).toBe(1);
    expect(metrics.statusCounts.Shipped).toBe(3);
    expect(metrics.lowStockProducts.map((entry) => entry.slug)).toEqual([
      "main-distribution-switchboard",
      "installation-test-kit",
      "lumatouch-smart-light-switch",
    ]);
    expect(metrics.outOfStockProducts.map((entry) => entry.slug)).toEqual(["right-angle-gear-motor"]);
    expect(metrics.revenueByDay).toHaveLength(7);
    expect(metrics.revenueByDay.at(-1)?.date).toBe("2026-12-29");
    const recentRevenue = seeded
      .filter((order) => order.status !== "Cancelled")
      .filter((order) => order.placedAt.slice(0, 10) >= "2026-12-23")
      .reduce((sum, order) => sum + order.totalCents, 0);
    expect(metrics.revenueByDay.reduce((sum, day) => sum + day.totalCents, 0)).toBe(recentRevenue);
    expect(metrics.topProducts.length).toBeGreaterThan(0);
    expect(metrics.topProducts[0].quantity).toBeGreaterThanOrEqual(metrics.topProducts[1].quantity);
  });
});
