export type CategorySlug =
  | "industrial-electrical-equipment"
  | "cables-wires"
  | "lighting-led"
  | "switches-sockets"
  | "circuit-protection"
  | "electrical-tools"
  | "power-distribution";

export type BrandSlug =
  | "voltedge-pro"
  | "breakerpoint"
  | "ampline"
  | "lumengrid"
  | "conduitworks"
  | "phaselab"
  | "ohmcraft"
  | "arcsafe";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type DiscountCode = "VOLT10" | "POWER25" | "FREESHIP";

export type ShippingMethodId = "standard" | "express";

export type OrderStatus = "Processing" | "Packed" | "Shipped" | "Delivered" | "Cancelled";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  photoId: string;
  seoTitle: string;
  seoDescription: string;
}

export interface Brand {
  slug: BrandSlug;
  name: string;
  tagline: string;
  description: string;
  focus: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  label: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sku: string;
  category: CategorySlug;
  brand: BrandSlug;
  priceCents: number;
  compareAtPriceCents: number | null;
  stock: number;
  shortDescription: string;
  description: string;
  features: string[];
  specs: ProductSpec[];
  images: ProductImage[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  isNew: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  popularity: number;
  createdAt: string;
  tags: string[];
}

export interface ProductInput {
  name: string;
  category: CategorySlug;
  brand: BrandSlug;
  sku: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  stock: number;
  shortDescription: string;
  description: string;
  features: string[];
  specs: ProductSpec[];
  image: string;
  isNew: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  tags: string[];
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartState {
  items: CartLine[];
  discountCode: DiscountCode | null;
}

export interface PricingLine {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  brand: BrandSlug;
  image: string;
  unitPriceCents: number;
  compareAtPriceCents: number | null;
  quantity: number;
  stock: number;
  lineTotalCents: number;
}

export interface PricingResult {
  lines: PricingLine[];
  itemCount: number;
  merchandiseSubtotalCents: number;
  catalogSavingsCents: number;
  discountCode: DiscountCode | null;
  discountLabel: string | null;
  discountCents: number;
  discountNotAppliedReason: string | null;
  discountedMerchandiseCents: number;
  shippingMethod: ShippingMethodId;
  shippingLabel: string;
  shippingCents: number;
  shippingSavingsCents: number;
  taxCents: number;
  totalCents: number;
  freeStandardShippingThresholdCents: number;
  amountToFreeStandardShippingCents: number;
  freeStandardShippingUnlocked: boolean;
}

export interface AddressFields {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface SavedAddress extends AddressFields {
  id: string;
  label: string;
  isDefault: boolean;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  brand: BrandSlug;
  image: string;
  unitPriceCents: number;
  compareAtPriceCents: number | null;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customer: OrderCustomer;
  shippingAddress: AddressFields;
  shippingMethod: ShippingMethodId;
  shippingLabel: string;
  items: OrderItem[];
  itemCount: number;
  merchandiseSubtotalCents: number;
  discountCode: DiscountCode | null;
  discountLabel: string | null;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  status: OrderStatus;
  placedAt: string;
  isSample: boolean;
  statusHistory: OrderStatusEvent[];
  customerNote?: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordDigest: string;
  addresses: SavedAddress[];
  createdAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface ProfileInput {
  name: string;
  email: string;
  phone: string;
}

export interface AddressInput extends AddressFields {
  label: string;
  isDefault?: boolean;
}

export interface PlaceOrderInput {
  customer: OrderCustomer;
  shippingAddress: AddressFields;
  shippingMethod: ShippingMethodId;
  customerNote?: string;
}

export type ActionResult<T = object> =
  | ({ ok: true; message?: string } & T)
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export type CatalogSort =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "newest"
  | "name-asc";

export type AvailabilityFilter = "all" | "in_stock" | "on_sale";

export interface CatalogQuery {
  q?: string;
  category?: CategorySlug | "all";
  brand?: BrandSlug | "all";
  minPrice?: number;
  maxPrice?: number;
  availability?: AvailabilityFilter;
  sort?: CatalogSort;
  page?: number;
  perPage?: number;
}

export interface CatalogResult {
  items: Product[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
  priceBounds: { minCents: number; maxCents: number } | null;
}

export interface ImageCredit {
  id: string;
  author: string;
  authorUrl?: string;
  sourceUrl: string;
  license: "Pexels License";
  usedFor: string[];
}

export interface OrderMetrics {
  orderCount: number;
  revenueCents: number;
  averageOrderValueCents: number;
  unitsSold: number;
  activeOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  statusCounts: Record<OrderStatus, number>;
  revenueByDay: { date: string; label: string; totalCents: number }[];
  topProducts: { productId: string; name: string; quantity: number; revenueCents: number }[];
}
