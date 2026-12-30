import { describe, expect, it } from "vitest";
import { SEED_PRODUCTS } from "@/data/products";
import {
  DISCOUNTS,
  EXPRESS_SHIPPING_CENTS,
  FREE_STANDARD_SHIPPING_THRESHOLD_CENTS,
  MAX_LINE_QUANTITY,
  STANDARD_SHIPPING_CENTS,
  TAX_RATE_BPS,
  computePricing,
  getCartEligibility,
  normalizeCartLines,
  normalizeDiscountCode,
  normalizeShippingMethod,
  validateDiscountCode,
} from "@/lib/pricing";

const product = (slug: string) => {
  const found = SEED_PRODUCTS.find((entry) => entry.slug === slug);
  if (!found) throw new Error(`Missing product fixture: ${slug}`);
  return found;
};

const mcb = product("din-rail-miniature-circuit-breaker"); // 1850
const multimeter = product("vx-820-digital-multimeter"); // 7900
const inverter = product("hybrid-solar-inverter-5kw"); // 129500
const gearMotor = product("right-angle-gear-motor"); // stock 0
const smartSwitch = product("lumatouch-smart-light-switch"); // 2900, stock 5

describe("discount validation", () => {
  it("normalizes codes and shipping methods", () => {
    expect(normalizeDiscountCode(" volt10 ")).toBe("VOLT10");
    expect(normalizeDiscountCode("BOGUS")).toBeNull();
    expect(normalizeDiscountCode(null)).toBeNull();
    expect(normalizeShippingMethod("express")).toBe("express");
    expect(normalizeShippingMethod("overnight")).toBe("standard");
    expect(normalizeShippingMethod(undefined)).toBe("standard");
  });

  it("rejects empty, unknown and ineligible codes with helpful messages", () => {
    expect(validateDiscountCode("", 5000)).toEqual({ ok: false, message: "Enter a promo code." });
    expect(validateDiscountCode("savebig", 5000).ok).toBe(false);
    expect(validateDiscountCode("SAVEBIG", 5000)).toMatchObject({ ok: false });
    const powerLow = validateDiscountCode("POWER25", 19999);
    expect(powerLow).toEqual({
      ok: false,
      message: "POWER25 requires a merchandise subtotal of $200.00 or more.",
    });
    expect(validateDiscountCode("POWER25", 20000)).toEqual({ ok: true, code: "POWER25" });
    expect(validateDiscountCode("volt10", 100)).toEqual({ ok: true, code: "VOLT10" });
    expect(validateDiscountCode("freeship", 100)).toEqual({ ok: true, code: "FREESHIP" });
    expect(DISCOUNTS.POWER25.amountOffCents).toBe(2500);
  });
});

describe("cart normalization", () => {
  it("merges duplicates, drops unknown and out-of-stock products, caps quantities", () => {
    expect(
      normalizeCartLines(
        [
          { productId: mcb.id, quantity: 2 },
          { productId: mcb.id, quantity: 3 },
          { productId: "missing", quantity: 2 },
          { productId: gearMotor.id, quantity: 1 },
          { productId: smartSwitch.id, quantity: 99 },
          { productId: multimeter.id, quantity: -4 },
        ],
        SEED_PRODUCTS,
      ),
    ).toEqual([
      { productId: mcb.id, quantity: 5 },
      { productId: smartSwitch.id, quantity: 5 },
    ]);
  });

  it("caps at MAX_LINE_QUANTITY when stock is high", () => {
    const lines = normalizeCartLines([{ productId: mcb.id, quantity: 500 }], SEED_PRODUCTS);
    expect(lines).toEqual([{ productId: mcb.id, quantity: MAX_LINE_QUANTITY }]);
  });

  it("prepares cart eligibility totals", () => {
    expect(getCartEligibility([{ productId: mcb.id, quantity: 2 }], SEED_PRODUCTS)).toEqual({
      merchandiseSubtotalCents: 3700,
      itemCount: 2,
    });
  });
});

describe("computePricing", () => {
  it("returns zero totals for an empty cart", () => {
    const totals = computePricing([], SEED_PRODUCTS, null, "standard");
    expect(totals.lines).toHaveLength(0);
    expect(totals.itemCount).toBe(0);
    expect(totals.merchandiseSubtotalCents).toBe(0);
    expect(totals.shippingCents).toBe(0);
    expect(totals.taxCents).toBe(0);
    expect(totals.totalCents).toBe(0);
    expect(totals.discountCode).toBeNull();
    expect(totals.shippingSavingsCents).toBe(0);
  });

  it("calculates merchandise, standard shipping and 8.25% tax", () => {
    const totals = computePricing(
      [{ productId: mcb.id, quantity: 2 }],
      SEED_PRODUCTS,
      null,
      "standard",
    );
    expect(totals.merchandiseSubtotalCents).toBe(3700);
    expect(totals.catalogSavingsCents).toBe(700);
    expect(totals.discountedMerchandiseCents).toBe(3700);
    expect(totals.shippingCents).toBe(STANDARD_SHIPPING_CENTS);
    expect(totals.taxCents).toBe(Math.round((3700 * TAX_RATE_BPS) / 10000));
    expect(totals.taxCents).toBe(305);
    expect(totals.totalCents).toBe(3700 + 2499 + 305);
    expect(totals.amountToFreeStandardShippingCents).toBe(FREE_STANDARD_SHIPPING_THRESHOLD_CENTS - 3700);
    expect(totals.freeStandardShippingUnlocked).toBe(false);
    expect(EXPRESS_SHIPPING_CENTS).toBe(4999);
  });

  it("applies VOLT10 to merchandise before tax and shipping threshold", () => {
    const totals = computePricing(
      [{ productId: inverter.id, quantity: 1 }],
      SEED_PRODUCTS,
      "VOLT10",
      "standard",
    );
    expect(totals.merchandiseSubtotalCents).toBe(129500);
    expect(totals.discountCode).toBe("VOLT10");
    expect(totals.discountCents).toBe(12950);
    expect(totals.discountedMerchandiseCents).toBe(116550);
    expect(totals.shippingCents).toBe(0);
    expect(totals.taxCents).toBe(Math.round((116550 * TAX_RATE_BPS) / 10000));
    expect(totals.totalCents).toBe(116550 + totals.taxCents);
    expect(totals.freeStandardShippingUnlocked).toBe(true);
    expect(totals.shippingSavingsCents).toBe(2499);
  });

  it("applies POWER25 only at or above a $200 merchandise subtotal", () => {
    const below = computePricing(
      [{ productId: multimeter.id, quantity: 2 }],
      SEED_PRODUCTS,
      "POWER25",
      "standard",
    );
    expect(below.merchandiseSubtotalCents).toBe(15800);
    expect(below.discountCents).toBe(0);
    expect(below.discountedMerchandiseCents).toBe(15800);
    expect(below.discountNotAppliedReason).toContain("$200.00");
    expect(below.totalCents).toBe(15800 + 2499 + 1304);

    const exact = computePricing(
      [{ productId: multimeter.id, quantity: 2 }, { productId: mcb.id, quantity: 2 }],
      SEED_PRODUCTS,
      "POWER25",
      "standard",
    );
    expect(exact.merchandiseSubtotalCents).toBe(19500);
    const third = computePricing(
      [{ productId: multimeter.id, quantity: 2 }, { productId: mcb.id, quantity: 3 }],
      SEED_PRODUCTS,
      "POWER25",
      "standard",
    );
    expect(third.merchandiseSubtotalCents).toBe(21350);
    expect(third.discountCents).toBe(2500);
    expect(third.discountedMerchandiseCents).toBe(18850);
    expect(third.taxCents).toBe(Math.round((18850 * TAX_RATE_BPS) / 10000));
    expect(third.freeStandardShippingUnlocked).toBe(false);
    expect(exact.discountNotAppliedReason).not.toBeNull();
  });

  it("applies the free-shipping threshold after discounts", () => {
    const items = [
      { productId: product("24-way-distribution-board").id, quantity: 1 }, // 13800
      { productId: mcb.id, quantity: 7 }, // 12950 -> subtotal 26750
    ];
    const noCode = computePricing(items, SEED_PRODUCTS, null, "standard");
    expect(noCode.merchandiseSubtotalCents).toBe(26750);
    expect(noCode.shippingCents).toBe(0);

    const discounted = computePricing(items, SEED_PRODUCTS, "VOLT10", "standard");
    expect(discounted.discountCents).toBe(2675);
    expect(discounted.discountedMerchandiseCents).toBe(24075);
    expect(discounted.freeStandardShippingUnlocked).toBe(false);
    expect(discounted.shippingCents).toBe(STANDARD_SHIPPING_CENTS);
    expect(discounted.amountToFreeStandardShippingCents).toBe(925);
  });

  it("gives FREESHIP on standard only, not express", () => {
    const cheap = [{ productId: product("lumen-core-a19-led-bulb").id, quantity: 2 }];
    const standard = computePricing(cheap, SEED_PRODUCTS, "FREESHIP", "standard");
    expect(standard.shippingCents).toBe(0);
    expect(standard.shippingSavingsCents).toBe(2499);
    expect(standard.totalCents).toBe(1380 + 114);
    const express = computePricing(cheap, SEED_PRODUCTS, "FREESHIP", "express");
    expect(express.shippingCents).toBe(4999);
    expect(express.shippingSavingsCents).toBe(0);
    expect(express.totalCents).toBe(1380 + 4999 + 114);
  });

  it("only allows one discount at a time and ignores unknown codes", () => {
    const items = [{ productId: inverter.id, quantity: 1 }];
    const totals = computePricing(items, SEED_PRODUCTS, "POWER25", "standard");
    expect(totals.discountCode).toBe("POWER25");
    expect(totals.discountCents).toBe(2500);
    const unknown = computePricing(items, SEED_PRODUCTS, "NOTREAL", "standard");
    expect(unknown.discountCode).toBeNull();
    expect(unknown.discountCents).toBe(0);
  });

  it("drops unavailable lines and caps cart quantities during pricing", () => {
    const totals = computePricing(
      [
        { productId: gearMotor.id, quantity: 1 },
        { productId: "nope", quantity: 3 },
        { productId: smartSwitch.id, quantity: 12 },
      ],
      SEED_PRODUCTS,
      null,
      "standard",
    );
    expect(totals.lines).toHaveLength(1);
    expect(totals.lines[0].quantity).toBe(5);
    expect(totals.itemCount).toBe(5);
    expect(totals.merchandiseSubtotalCents).toBe(14500);
  });
});
