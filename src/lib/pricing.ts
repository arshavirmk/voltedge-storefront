import type {
  CartLine,
  DiscountCode,
  PricingLine,
  PricingResult,
  Product,
  ShippingMethodId,
} from "@/types";
import { formatCurrency } from "@/lib/format";

export const TAX_RATE_BPS = 825;
export const FREE_STANDARD_SHIPPING_THRESHOLD_CENTS = 25000;
export const STANDARD_SHIPPING_CENTS = 2499;
export const EXPRESS_SHIPPING_CENTS = 4999;
export const MAX_LINE_QUANTITY = 99;

export type DiscountKind = "percent" | "fixed" | "free_shipping";

export interface DiscountDefinition {
  code: DiscountCode;
  kind: DiscountKind;
  percentOff?: number;
  amountOffCents?: number;
  minMerchandiseCents: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const DISCOUNTS: Record<DiscountCode, DiscountDefinition> = {
  VOLT10: {
    code: "VOLT10",
    kind: "percent",
    percentOff: 10,
    minMerchandiseCents: 0,
    label: "VOLT10 · 10% off merchandise",
    shortLabel: "10% off",
    description: "Save 10% on your merchandise subtotal.",
  },
  POWER25: {
    code: "POWER25",
    kind: "fixed",
    amountOffCents: 2500,
    minMerchandiseCents: 20000,
    label: "POWER25 · $25 off orders $200+",
    shortLabel: "$25 off",
    description: "Save $25 when your merchandise subtotal is $200.00 or more.",
  },
  FREESHIP: {
    code: "FREESHIP",
    kind: "free_shipping",
    minMerchandiseCents: 0,
    label: "FREESHIP · Free standard shipping",
    shortLabel: "Free standard shipping",
    description: "Standard ground shipping is free; express upgrades are still $49.99.",
  },
};

export const DISCOUNT_CODES: DiscountCode[] = ["VOLT10", "POWER25", "FREESHIP"];

export interface ShippingOption {
  id: ShippingMethodId;
  label: string;
  description: string;
  priceCents: number;
  estimate: string;
}

export const SHIPPING_OPTIONS: Record<ShippingMethodId, ShippingOption> = {
  standard: {
    id: "standard",
    label: "Standard Ground",
    description: "Free on discounted merchandise of $250.00 or more.",
    priceCents: STANDARD_SHIPPING_CENTS,
    estimate: "3–5 business days",
  },
  express: {
    id: "express",
    label: "Express",
    description: "Priority handling and faster delivery.",
    priceCents: EXPRESS_SHIPPING_CENTS,
    estimate: "1–2 business days",
  },
};

export const SHIPPING_METHOD_IDS: ShippingMethodId[] = ["standard", "express"];

export function isDiscountCode(value: string | null | undefined): value is DiscountCode {
  return Boolean(value && (DISCOUNT_CODES as string[]).includes(value.toUpperCase()));
}

export function normalizeDiscountCode(value: string | null | undefined): DiscountCode | null {
  if (!value) return null;
  const normalized = value.trim().toUpperCase();
  return isDiscountCode(normalized) ? normalized : null;
}

export function normalizeShippingMethod(value: string | null | undefined): ShippingMethodId {
  return value === "express" ? "express" : "standard";
}

export function getShippingOption(method: ShippingMethodId): ShippingOption {
  return SHIPPING_OPTIONS[normalizeShippingMethod(method)];
}

export function getDiscountNotice(minMerchandiseCents: number): string {
  return `requires a merchandise subtotal of ${formatCurrency(minMerchandiseCents)} or more.`;
}

export type DiscountValidation = { ok: true; code: DiscountCode } | { ok: false; message: string };

export function validateDiscountCode(
  rawCode: string | null | undefined,
  merchandiseSubtotalCents: number,
): DiscountValidation {
  const trimmed = (rawCode ?? "").trim().toUpperCase();
  if (!trimmed) {
    return { ok: false, message: "Enter a promo code." };
  }
  if (!isDiscountCode(trimmed)) {
    return { ok: false, message: "That code is not recognized. Try VOLT10, POWER25 or FREESHIP." };
  }
  const discount = DISCOUNTS[trimmed];
  if (merchandiseSubtotalCents < discount.minMerchandiseCents) {
    return { ok: false, message: `${trimmed} ${getDiscountNotice(discount.minMerchandiseCents)}` };
  }
  return { ok: true, code: trimmed };
}

export function normalizeCartLines(items: CartLine[], products: Product[]): CartLine[] {
  const productMap = new Map(products.map((product) => [product.id, product]));
  const quantities = new Map<string, number>();

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || !Number.isFinite(item.quantity)) continue;
    const requested = Math.floor(item.quantity);
    if (requested <= 0) continue;
    const max = Math.min(product.stock, MAX_LINE_QUANTITY);
    if (max <= 0) continue;
    const current = quantities.get(product.id) ?? 0;
    quantities.set(product.id, Math.min(current + requested, max));
  }

  const normalized: CartLine[] = [];
  for (const [productId, quantity] of quantities) {
    if (quantity > 0) normalized.push({ productId, quantity });
  }
  return normalized;
}

export function getCartEligibility(
  items: CartLine[],
  products: Product[],
): { merchandiseSubtotalCents: number; itemCount: number } {
  const normalized = normalizeCartLines(items, products);
  const productMap = new Map(products.map((product) => [product.id, product]));
  let merchandiseSubtotalCents = 0;
  let itemCount = 0;
  for (const line of normalized) {
    const product = productMap.get(line.productId);
    if (!product) continue;
    merchandiseSubtotalCents += product.priceCents * line.quantity;
    itemCount += line.quantity;
  }
  return { merchandiseSubtotalCents, itemCount };
}

export function computePricing(
  items: CartLine[],
  products: Product[],
  requestedDiscountCode: DiscountCode | string | null,
  requestedShippingMethod: ShippingMethodId | string = "standard",
): PricingResult {
  const productMap = new Map(products.map((product) => [product.id, product]));
  const normalized = normalizeCartLines(items, products);
  const shippingMethod = normalizeShippingMethod(requestedShippingMethod);

  const lines: PricingLine[] = [];
  let itemCount = 0;
  let merchandiseSubtotalCents = 0;
  let catalogSavingsCents = 0;

  for (const item of normalized) {
    const product = productMap.get(item.productId);
    if (!product) continue;
    const lineTotalCents = product.priceCents * item.quantity;
    const hasCompareAt =
      product.compareAtPriceCents !== null && product.compareAtPriceCents > product.priceCents;
    if (hasCompareAt && product.compareAtPriceCents !== null) {
      catalogSavingsCents += (product.compareAtPriceCents - product.priceCents) * item.quantity;
    }
    lines.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      brand: product.brand,
      image: product.images[0]?.src ?? "",
      unitPriceCents: product.priceCents,
      compareAtPriceCents: product.compareAtPriceCents,
      quantity: item.quantity,
      stock: product.stock,
      lineTotalCents,
    });
    itemCount += item.quantity;
    merchandiseSubtotalCents += lineTotalCents;
  }

  const discountCode: DiscountCode | null =
    lines.length > 0 ? normalizeDiscountCode(requestedDiscountCode) : null;
  let discountCents = 0;
  let discountLabel: string | null = null;
  let discountNotAppliedReason: string | null = null;

  if (discountCode) {
    const definition = DISCOUNTS[discountCode];
    discountLabel = definition.label;
    if (merchandiseSubtotalCents < definition.minMerchandiseCents) {
      discountNotAppliedReason = `${discountCode} ${getDiscountNotice(definition.minMerchandiseCents)} Add more to your cart or remove the code.`;
    } else if (definition.kind === "percent") {
      discountCents = Math.round((merchandiseSubtotalCents * (definition.percentOff ?? 0)) / 100);
    } else if (definition.kind === "fixed") {
      discountCents = Math.min(definition.amountOffCents ?? 0, merchandiseSubtotalCents);
    }
  }

  const discountedMerchandiseCents = Math.max(0, merchandiseSubtotalCents - discountCents);
  const freeShippingOfferApplied =
    discountCode === "FREESHIP" && discountNotAppliedReason === null;
  const freeStandardShippingUnlocked =
    freeShippingOfferApplied ||
    discountedMerchandiseCents >= FREE_STANDARD_SHIPPING_THRESHOLD_CENTS;

  let shippingCents: number;
  if (itemCount === 0) {
    shippingCents = 0;
  } else if (shippingMethod === "express") {
    shippingCents = EXPRESS_SHIPPING_CENTS;
  } else {
    shippingCents = freeStandardShippingUnlocked ? 0 : STANDARD_SHIPPING_CENTS;
  }

  const shippingBaseCents =
    shippingMethod === "express" ? EXPRESS_SHIPPING_CENTS : STANDARD_SHIPPING_CENTS;
  const shippingSavingsCents =
    itemCount === 0 ? 0 : Math.max(0, shippingBaseCents - shippingCents);

  const taxCents = Math.round((discountedMerchandiseCents * TAX_RATE_BPS) / 10000);
  const totalCents = discountedMerchandiseCents + shippingCents + taxCents;

  return {
    lines,
    itemCount,
    merchandiseSubtotalCents,
    catalogSavingsCents,
    discountCode,
    discountLabel,
    discountCents,
    discountNotAppliedReason,
    discountedMerchandiseCents,
    shippingMethod,
    shippingLabel: SHIPPING_OPTIONS[shippingMethod].label,
    shippingCents,
    shippingSavingsCents,
    taxCents,
    totalCents,
    freeStandardShippingThresholdCents: FREE_STANDARD_SHIPPING_THRESHOLD_CENTS,
    amountToFreeStandardShippingCents: Math.max(
      0,
      FREE_STANDARD_SHIPPING_THRESHOLD_CENTS - discountedMerchandiseCents,
    ),
    freeStandardShippingUnlocked,
  };
}
