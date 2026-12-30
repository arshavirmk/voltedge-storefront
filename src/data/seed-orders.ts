import type {
  AddressFields,
  DiscountCode,
  Order,
  OrderCustomer,
  OrderItem,
  OrderStatus,
  OrderStatusEvent,
  Product,
  ShippingMethodId,
} from "@/types";
import { computePricing } from "@/lib/pricing";
import { DEMO_EMAIL, DEMO_USER_ID } from "@/data/users";

const DEMO_HOME: AddressFields = {
  fullName: "Alex Morgan",
  phone: "(206) 555-0142",
  street: "4821 Harbor Avenue SW",
  city: "Seattle",
  state: "WA",
  postalCode: "98116",
  country: "United States",
};

const DEMO_WAREHOUSE: AddressFields = {
  fullName: "Alex Morgan",
  phone: "(206) 555-0142",
  street: "2200 Westlake Industrial Way, Suite B",
  city: "Seattle",
  state: "WA",
  postalCode: "98134",
  country: "United States",
};

const DEMO_CUSTOMER: OrderCustomer = {
  name: "Alex Morgan",
  email: DEMO_EMAIL,
  phone: "(206) 555-0142",
};

interface SeedOrderDefinition {
  number: string;
  userId: string | null;
  customer: OrderCustomer;
  shippingAddress: AddressFields;
  items: [slug: string, quantity: number][];
  discountCode?: DiscountCode;
  shippingMethod?: ShippingMethodId;
  status: OrderStatus;
  daysAgo: number;
  customerNote?: string;
}

function guest(
  name: string,
  email: string,
  phone: string,
  street: string,
  city: string,
  state: string,
  postalCode: string,
): Pick<SeedOrderDefinition, "customer" | "shippingAddress"> {
  return {
    customer: { name, email, phone },
    shippingAddress: { fullName: name, phone, street, city, state, postalCode, country: "United States" },
  };
}

const DEFINITIONS: SeedOrderDefinition[] = [
  {
    number: "VE-10001",
    userId: DEMO_USER_ID,
    customer: DEMO_CUSTOMER,
    shippingAddress: DEMO_HOME,
    items: [
      ["din-rail-miniature-circuit-breaker", 4],
      ["cat6-patch-cables-10-pack", 1],
    ],
    status: "Delivered",
    daysAgo: 28,
  },
  {
    number: "VE-10002",
    userId: DEMO_USER_ID,
    customer: DEMO_CUSTOMER,
    shippingAddress: DEMO_WAREHOUSE,
    items: [
      ["vx-820-digital-multimeter", 1],
      ["installation-test-kit", 1],
    ],
    discountCode: "VOLT10",
    status: "Shipped",
    daysAgo: 6,
  },
  {
    number: "VE-10003",
    userId: DEMO_USER_ID,
    customer: DEMO_CUSTOMER,
    shippingAddress: DEMO_HOME,
    items: [
      ["lumen-core-a19-led-bulb", 12],
      ["contractor-led-bulb-pack", 1],
      ["edge-series-switched-double-socket", 2],
    ],
    discountCode: "VOLT10",
    status: "Delivered",
    daysAgo: 19,
  },
  {
    number: "VE-10004",
    userId: DEMO_USER_ID,
    customer: DEMO_CUSTOMER,
    shippingAddress: DEMO_HOME,
    items: [["surge-protected-power-strip", 2]],
    status: "Processing",
    daysAgo: 1,
  },
  {
    number: "VE-10005",
    userId: null,
    ...guest(
      "Jordan Reeves",
      "jordan.reeves@example.com",
      "(503) 555-0184",
      "1418 NW Everett Street",
      "Portland",
      "OR",
      "97209",
    ),
    items: [
      ["motor-control-panel-15kw", 1],
      ["interface-relay-module", 4],
    ],
    shippingMethod: "express",
    status: "Delivered",
    daysAgo: 33,
  },
  {
    number: "VE-10006",
    userId: null,
    ...guest(
      "Priya Nandakumar",
      "priya.nandakumar@example.com",
      "(512) 555-0119",
      "301 Congress Avenue",
      "Austin",
      "TX",
      "78701",
    ),
    items: [
      ["24-way-distribution-board", 1],
      ["din-rail-miniature-circuit-breaker", 6],
    ],
    discountCode: "VOLT10",
    status: "Packed",
    daysAgo: 3,
  },
  {
    number: "VE-10007",
    userId: null,
    ...guest(
      "Marcus Thornton",
      "marcus.thornton@example.com",
      "(303) 555-0162",
      "1550 Wynkoop Street",
      "Denver",
      "CO",
      "80202",
    ),
    items: [["hybrid-solar-inverter-5kw", 1]],
    discountCode: "POWER25",
    status: "Shipped",
    daysAgo: 5,
  },
  {
    number: "VE-10008",
    userId: null,
    ...guest(
      "Sophie Keller",
      "sophie.keller@example.com",
      "(312) 555-0177",
      "500 West Madison Street",
      "Chicago",
      "IL",
      "60661",
    ),
    items: [["lumatouch-smart-light-switch", 2]],
    status: "Cancelled",
    daysAgo: 12,
  },
  {
    number: "VE-10009",
    userId: null,
    ...guest(
      "Andre Coleman",
      "andre.coleman@example.com",
      "(404) 555-0125",
      "225 Peachtree Street NW",
      "Atlanta",
      "GA",
      "30303",
    ),
    items: [
      ["heavy-duty-extension-cord-25ft", 3],
      ["edge-series-switched-double-socket", 5],
      ["edge-series-rocker-switch", 10],
    ],
    status: "Delivered",
    daysAgo: 15,
  },
  {
    number: "VE-10010",
    userId: null,
    ...guest(
      "Hannah Lindqvist",
      "hannah.lindqvist@example.com",
      "(612) 555-0138",
      "800 Nicollet Mall",
      "Minneapolis",
      "MN",
      "55402",
    ),
    items: [
      ["vx-cm60-clamp-meter", 1],
      ["vx-820-digital-multimeter", 1],
    ],
    discountCode: "POWER25",
    status: "Delivered",
    daysAgo: 9,
  },
  {
    number: "VE-10011",
    userId: null,
    ...guest(
      "Victor Alvarez",
      "victor.alvarez@example.com",
      "(602) 555-0146",
      "2 North Central Avenue",
      "Phoenix",
      "AZ",
      "85004",
    ),
    items: [["main-distribution-switchboard", 1]],
    status: "Shipped",
    daysAgo: 10,
    customerNote: "Coordinate delivery with the site foreman at least 48 hours ahead (sample note).",
  },
  {
    number: "VE-10012",
    userId: null,
    ...guest(
      "Leah Park",
      "leah.park@example.com",
      "(617) 555-0193",
      "100 Federal Street",
      "Boston",
      "MA",
      "02110",
    ),
    items: [
      ["ip65-rotary-isolator-switch", 3],
      ["liquid-tight-flexible-conduit", 2],
    ],
    status: "Cancelled",
    daysAgo: 21,
  },
];

function buildHistory(status: OrderStatus, placedAt: Date): OrderStatusEvent[] {
  const at = (days: number) => new Date(placedAt.getTime() + days * 86_400_000).toISOString();
  const processing: OrderStatusEvent = {
    status: "Processing",
    at: placedAt.toISOString(),
    note: "Sample order placed (demo history).",
  };
  if (status === "Processing") return [processing];
  if (status === "Cancelled") {
    return [
      processing,
      { status: "Cancelled", at: at(1), note: "Sample order cancelled before dispatch." },
    ];
  }
  const packed: OrderStatusEvent = {
    status: "Packed",
    at: at(0.25),
    note: "Sample order picked and packed.",
  };
  if (status === "Packed") return [processing, packed];
  const shipped: OrderStatusEvent = {
    status: "Shipped",
    at: at(2),
    note: "Sample order handed to the carrier.",
  };
  if (status === "Shipped") return [processing, packed, shipped];
  return [
    processing,
    packed,
    shipped,
    { status: "Delivered", at: at(5), note: "Sample order delivered." },
  ];
}

function buildSeedOrder(
  def: SeedOrderDefinition,
  index: number,
  productBySlug: Map<string, Product>,
  now: Date,
): Order {
  const cartItems = def.items.map(([slug, quantity]) => {
    const product = productBySlug.get(slug);
    if (!product) {
      throw new Error(`Seed order ${def.number} references unknown product slug: ${slug}`);
    }
    return { productId: product.id, quantity };
  });
  const pricing = computePricing(
    cartItems,
    Array.from(productBySlug.values()),
    def.discountCode ?? null,
    def.shippingMethod ?? "standard",
  );
  const placedAt = new Date(now.getTime());
  placedAt.setUTCDate(placedAt.getUTCDate() - def.daysAgo);
  placedAt.setUTCHours(14 + (index % 5), 15 + (index % 4) * 7, 0, 0);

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

  return {
    id: def.number,
    orderNumber: def.number,
    userId: def.userId,
    customer: { ...def.customer, email: def.customer.email.toLowerCase() },
    shippingAddress: { ...def.shippingAddress },
    shippingMethod: pricing.shippingMethod,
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
    status: def.status,
    placedAt: placedAt.toISOString(),
    isSample: true,
    statusHistory: buildHistory(def.status, placedAt),
    ...(def.customerNote ? { customerNote: def.customerNote } : {}),
  };
}

export function createSeedOrders(products: Product[], now: Date = new Date()): Order[] {
  const productBySlug = new Map(products.map((product) => [product.slug, product]));
  return DEFINITIONS.map((def, index) => buildSeedOrder(def, index, productBySlug, now));
}
