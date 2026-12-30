import type {
  AddressFields,
  CartLine,
  DiscountCode,
  Order,
  OrderItem,
  OrderMetrics,
  OrderStatus,
  OrderStatusEvent,
  PlaceOrderInput,
  Product,
  ShippingMethodId,
} from "@/types";
import { isValidEmail, normalizeEmail } from "@/lib/account";
import { formatShortDate } from "@/lib/format";
import { generateOrderNumber } from "@/lib/id";
import {
  MAX_LINE_QUANTITY,
  computePricing,
  normalizeDiscountCode,
  normalizeShippingMethod,
} from "@/lib/pricing";

export const ORDER_STATUSES: OrderStatus[] = [
  "Processing",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export type OrderStatusTone = "info" | "warning" | "accent" | "success" | "danger";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: OrderStatus; description: string; tone: OrderStatusTone }
> = {
  Processing: {
    label: "Processing",
    description: "Order received and being prepared for the warehouse.",
    tone: "info",
  },
  Packed: {
    label: "Packed",
    description: "Order picked, packed and awaiting carrier pickup.",
    tone: "warning",
  },
  Shipped: {
    label: "Shipped",
    description: "Order handed to the carrier and on its way.",
    tone: "accent",
  },
  Delivered: {
    label: "Delivered",
    description: "Order delivered to the shipping address.",
    tone: "success",
  },
  Cancelled: {
    label: "Cancelled",
    description: "Order cancelled. Stock levels were not adjusted automatically.",
    tone: "danger",
  },
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as string[]).includes(value);
}

export interface OrderBuildInput extends PlaceOrderInput {
  items: CartLine[];
  discountCode: DiscountCode | string | null;
  userId: string | null;
}

export type OrderBuildResult =
  | { ok: true; order: Order }
  | { ok: false; message: string; errors: Record<string, string> };

function validateContact(input: PlaceOrderInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.customer.name?.trim()) errors["customer.name"] = "Contact name is required.";
  if (!isValidEmail(input.customer.email ?? "")) {
    errors["customer.email"] = "Enter a valid email address.";
  }
  if (!input.customer.phone?.trim()) errors["customer.phone"] = "Contact phone is required.";

  const address = input.shippingAddress;
  if (!address?.fullName?.trim()) errors["shipping.fullName"] = "Recipient name is required.";
  if (!address?.phone?.trim()) errors["shipping.phone"] = "Recipient phone is required.";
  if (!address?.street?.trim() || address.street.trim().length < 4) {
    errors["shipping.street"] = "Enter a street address.";
  }
  if (!address?.city?.trim()) errors["shipping.city"] = "City is required.";
  if (!address?.state?.trim()) errors["shipping.state"] = "State or region is required.";
  if (!address?.postalCode?.trim()) errors["shipping.postalCode"] = "Postal code is required.";
  if (!address?.country?.trim()) errors["shipping.country"] = "Country is required.";
  return errors;
}

export function buildOrder(
  input: OrderBuildInput,
  products: Product[],
  existingOrderNumbers: Iterable<string>,
  now: Date = new Date(),
): OrderBuildResult {
  const errors: Record<string, string> = {};
  const productMap = new Map(products.map((product) => [product.id, product]));

  const requested = new Map<string, number>();
  const itemErrors: string[] = [];

  for (const raw of input.items) {
    const product = productMap.get(raw.productId);
    if (!product) {
      itemErrors.push("One or more items in your cart are no longer available.");
      continue;
    }
    if (!Number.isInteger(raw.quantity) || raw.quantity <= 0) {
      itemErrors.push(`${product.name}: choose a quantity of at least 1.`);
      continue;
    }
    const combined = (requested.get(product.id) ?? 0) + raw.quantity;
    requested.set(product.id, combined);
  }

  for (const [productId, quantity] of requested) {
    const product = productMap.get(productId);
    if (!product) continue;
    if (quantity > MAX_LINE_QUANTITY) {
      itemErrors.push(`${product.name}: maximum ${MAX_LINE_QUANTITY} units per order.`);
    } else if (product.stock <= 0) {
      itemErrors.push(`${product.name} is out of stock. Remove it from your cart to continue.`);
    } else if (quantity > product.stock) {
      itemErrors.push(
        `${product.name}: only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} in stock.`,
      );
    }
  }

  if (requested.size === 0 && itemErrors.length === 0) {
    itemErrors.push("Your cart is empty. Add a product before checking out.");
  }
  if (itemErrors.length > 0) {
    errors.items = itemErrors.join(" ");
  }

  const contactErrors = validateContact(input);
  let discountError: string | null = null;
  let discountCode: DiscountCode | null = null;
  if (input.discountCode !== null && input.discountCode !== undefined) {
    discountCode = normalizeDiscountCode(input.discountCode);
    if (!discountCode) {
      discountError = "That promo code is not recognized. Remove it and try again.";
    }
  }

  const shippingMethod: ShippingMethodId = normalizeShippingMethod(input.shippingMethod);
  const items: CartLine[] = Array.from(requested.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
  const pricing = computePricing(items, products, discountCode, shippingMethod);

  if (discountError) errors.discount = discountError;
  else if (pricing.discountNotAppliedReason) errors.discount = pricing.discountNotAppliedReason;

  if (errors.items) {
    return { ok: false, message: errors.items, errors: { ...errors, ...contactErrors } };
  }
  if (Object.keys(contactErrors).length > 0) {
    const merged = { ...errors, ...contactErrors };
    return { ok: false, message: Object.values(contactErrors)[0], errors: merged };
  }
  if (errors.discount) {
    return { ok: false, message: errors.discount, errors };
  }
  if (pricing.lines.length === 0) {
    errors.items = "Your cart is empty. Add a product before checking out.";
    return { ok: false, message: errors.items, errors };
  }

  const orderNumber = generateOrderNumber(existingOrderNumbers, now);
  const placedAt = now.toISOString();
  const orderItems: OrderItem[] = pricing.lines.map((line) => ({
    productId: line.productId,
    name: line.name,
    slug: line.slug,
    sku: line.sku,
    brand: line.brand,
    image: line.image,
    unitPriceCents: line.unitPriceCents,
    compareAtPriceCents: line.compareAtPriceCents,
    quantity: line.quantity,
    lineTotalCents: line.lineTotalCents,
  }));

  const shippingAddress: AddressFields = {
    fullName: input.shippingAddress.fullName.trim(),
    phone: input.shippingAddress.phone.trim(),
    street: input.shippingAddress.street.trim(),
    city: input.shippingAddress.city.trim(),
    state: input.shippingAddress.state.trim(),
    postalCode: input.shippingAddress.postalCode.trim(),
    country: input.shippingAddress.country.trim(),
  };

  const note = input.customerNote?.trim();
  const order: Order = {
    id: orderNumber,
    orderNumber,
    userId: input.userId,
    customer: {
      name: input.customer.name.trim(),
      email: normalizeEmail(input.customer.email),
      phone: input.customer.phone.trim(),
    },
    shippingAddress,
    shippingMethod,
    shippingLabel: pricing.shippingLabel,
    items: orderItems,
    itemCount: pricing.itemCount,
    merchandiseSubtotalCents: pricing.merchandiseSubtotalCents,
    discountCode: pricing.discountCode,
    discountLabel: pricing.discountLabel,
    discountCents: pricing.discountCents,
    shippingCents: pricing.shippingCents,
    taxCents: pricing.taxCents,
    totalCents: pricing.totalCents,
    status: "Processing",
    placedAt,
    isSample: false,
    statusHistory: [
      {
        status: "Processing",
        at: placedAt,
        note: "Order placed with demo checkout. No payment was collected.",
      },
    ],
    ...(note ? { customerNote: note } : {}),
  };

  return { ok: true, order };
}

export type OrderStatusUpdate =
  | { ok: true; order: Order }
  | { ok: false; message: string };

export function applyOrderStatus(
  order: Order,
  status: OrderStatus,
  now: Date = new Date(),
  note?: string,
): OrderStatusUpdate {
  if (!isOrderStatus(status)) {
    return { ok: false, message: "Unknown order status." };
  }
  if (order.status === status) {
    return { ok: false, message: `Order ${order.orderNumber} is already marked ${status}.` };
  }
  const event: OrderStatusEvent = {
    status,
    at: now.toISOString(),
    note: note ?? "Status updated by the store admin (local demo).",
  };
  return {
    ok: true,
    order: {
      ...order,
      status,
      statusHistory: [...order.statusHistory, event],
    },
  };
}

export function getOrderByNumber(orders: Order[], orderNumber: string): Order | undefined {
  return orders.find((order) => order.orderNumber === orderNumber || order.id === orderNumber);
}

export function getAccountOrders(
  orders: Order[],
  user: { id: string; email: string },
): Order[] {
  const email = normalizeEmail(user.email);
  return orders
    .filter(
      (order) =>
        order.userId === user.id ||
        (order.userId === null && normalizeEmail(order.customer.email) === email),
    )
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
}

export function computeOrderMetrics(
  orders: Order[],
  products: Product[],
  now: Date = new Date(),
): OrderMetrics {
  const statusCounts = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0]),
  ) as Record<OrderStatus, number>;
  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;
  }

  const nonCancelled = orders.filter((order) => order.status !== "Cancelled");
  const revenueCents = nonCancelled.reduce((sum, order) => sum + order.totalCents, 0);
  const orderCount = nonCancelled.length;
  const unitsSold = nonCancelled.reduce((sum, order) => sum + order.itemCount, 0);

  const revenueByDay = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getTime());
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return { date: key, label: formatShortDate(key), totalCents: 0 };
  });
  const dayIndex = new Map(revenueByDay.map((entry, index) => [entry.date, index]));
  for (const order of nonCancelled) {
    const key = order.placedAt.slice(0, 10);
    const index = dayIndex.get(key);
    if (typeof index === "number") {
      revenueByDay[index].totalCents += order.totalCents;
    }
  }

  const topMap = new Map<string, { productId: string; name: string; quantity: number; revenueCents: number }>();
  for (const order of nonCancelled) {
    for (const item of order.items) {
      const current = topMap.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        quantity: 0,
        revenueCents: 0,
      };
      current.quantity += item.quantity;
      current.revenueCents += item.lineTotalCents;
      if (item.name) current.name = item.name;
      topMap.set(item.productId, current);
    }
  }
  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.quantity - a.quantity || b.revenueCents - a.revenueCents)
    .slice(0, 5);

  const lowStockProducts = products
    .filter((product) => product.stock > 0 && product.stock <= 5)
    .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name));
  const outOfStockProducts = products
    .filter((product) => product.stock <= 0)
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    orderCount,
    revenueCents,
    averageOrderValueCents: orderCount > 0 ? Math.round(revenueCents / orderCount) : 0,
    unitsSold,
    activeOrders: statusCounts.Processing + statusCounts.Packed + statusCounts.Shipped,
    deliveredOrders: statusCounts.Delivered,
    cancelledOrders: statusCounts.Cancelled,
    lowStockProducts,
    outOfStockProducts,
    statusCounts,
    revenueByDay,
    topProducts,
  };
}

export function canCancelOrderStatus(status: OrderStatus): boolean {
  return status === "Processing" || status === "Packed";
}
