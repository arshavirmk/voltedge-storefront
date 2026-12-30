import { createStore, type StoreApi } from "zustand/vanilla";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type {
  ActionResult,
  AddressInput,
  CartState,
  DemoUser,
  DiscountCode,
  Order,
  OrderStatus,
  PlaceOrderInput,
  Product,
  ProductInput,
  ProfileInput,
  RegisterInput,
  SavedAddress,
  SignInInput,
} from "@/types";
import { BRAND_SLUGS } from "@/data/brands";
import { CATEGORY_SLUGS } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { createSeedOrders } from "@/data/seed-orders";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD_DIGEST,
  COUNTRIES,
  createSeedUsers,
} from "@/data/users";
import {
  createDemoPasswordDigest,
  isValidEmail,
  normalizeEmail,
  verifyDemoPassword,
} from "@/lib/account";
import { createUniqueSlug, makeId } from "@/lib/id";
import { applyOrderStatus, buildOrder, isOrderStatus } from "@/lib/orders";
import {
  MAX_LINE_QUANTITY,
  getCartEligibility,
  isDiscountCode,
  normalizeCartLines,
  validateDiscountCode,
} from "@/lib/pricing";

export const STORAGE_KEY = "voltedge-demo-v1";
const STORE_VERSION = 1;

export interface PersistedDemoData {
  products: Product[];
  cart: CartState;
  users: DemoUser[];
  sessionUserId: string | null;
  adminSession: boolean;
  orders: Order[];
  lastOrderId: string | null;
}

export interface DemoActions {
  addToCart(productId: string, quantity?: number): ActionResult;
  setCartQuantity(productId: string, quantity: number): ActionResult;
  removeFromCart(productId: string): void;
  applyDiscount(rawCode: string): ActionResult;
  removeDiscount(): void;
  clearCart(): void;
  register(input: RegisterInput): ActionResult;
  signIn(input: SignInInput): ActionResult;
  signOut(): void;
  updateProfile(input: ProfileInput): ActionResult;
  addAddress(input: AddressInput): ActionResult<{ addressId: string }>;
  updateAddress(addressId: string, input: AddressInput): ActionResult;
  removeAddress(addressId: string): ActionResult;
  setDefaultAddress(addressId: string): ActionResult;
  placeOrder(input: PlaceOrderInput): ActionResult<{ orderNumber: string }>;
  adminSignIn(input: SignInInput): ActionResult;
  adminSignOut(): void;
  addProduct(input: ProductInput): ActionResult<{ productId: string; slug: string }>;
  updateProduct(productId: string, input: ProductInput): ActionResult;
  deleteProduct(productId: string): ActionResult;
  updateOrderStatus(orderNumber: string, status: OrderStatus): ActionResult;
  resetDemo(): void;
}

export type DemoState = PersistedDemoData & DemoActions;

export interface DemoStoreOptions {
  persist?: boolean;
  now?: Date;
}

const memoryStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_PATTERN = /^[+()\-.\s\d]+$/;
const SKU_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,23}$/;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createInitialData(now: Date = new Date()): PersistedDemoData {
  const products = clone(SEED_PRODUCTS);
  return {
    products,
    cart: { items: [], discountCode: null },
    users: createSeedUsers(),
    sessionUserId: null,
    adminSession: false,
    orders: createSeedOrders(products, now),
    lastOrderId: null,
  };
}

function sanitizeCart(cart: CartState, products: Product[]): CartState {
  const items = normalizeCartLines(cart.items, products);
  if (items.length === 0) return { items: [], discountCode: null };
  return {
    items,
    discountCode: isDiscountCode(cart.discountCode) ? cart.discountCode : null,
  };
}

function normalizeAddressDefaults(
  addresses: SavedAddress[],
  preferredDefaultId?: string | null,
): SavedAddress[] {
  if (addresses.length === 0) return addresses;
  const preferred = preferredDefaultId
    ? addresses.find((address) => address.id === preferredDefaultId)
    : undefined;
  const existingDefault = addresses.find((address) => address.isDefault);
  const defaultId = preferred?.id ?? existingDefault?.id ?? addresses[0].id;
  return addresses.map((address) => ({ ...address, isDefault: address.id === defaultId }));
}

function validateSavedAddress(input: AddressInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const label = input.label.trim();
  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  const street = input.street.trim();
  const city = input.city.trim();
  const state = input.state.trim();
  const postalCode = input.postalCode.trim();

  if (label.length < 2 || label.length > 24) errors.label = "Use 2 to 24 characters for the label.";
  if (fullName.length < 2 || fullName.length > 80) errors.fullName = "Enter a full name.";
  const digits = phone.replace(/\D/g, "");
  if (!PHONE_CHARS_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = "Enter a valid phone number (7 to 15 digits).";
  }
  if (street.length < 4 || street.length > 120) errors.street = "Enter a street address.";
  if (city.length < 2 || city.length > 60) errors.city = "Enter a city.";
  if (state.length < 2 || state.length > 60) errors.state = "Enter a state or region.";
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/.test(postalCode)) {
    errors.postalCode = "Enter a valid postal code.";
  }
  if (!(COUNTRIES as readonly string[]).includes(input.country)) {
    errors.country = "Choose a supported country.";
  }
  return errors;
}

function validateProductInput(
  input: ProductInput,
  products: Product[],
  existingId?: string,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  if (name.length < 3 || name.length > 90) {
    errors.name = "Product name must be 3 to 90 characters.";
  }
  if (!(CATEGORY_SLUGS as string[]).includes(input.category)) {
    errors.category = "Choose a category.";
  }
  if (!(BRAND_SLUGS as string[]).includes(input.brand)) {
    errors.brand = "Choose a brand.";
  }
  const sku = input.sku.trim().toUpperCase();
  if (!SKU_PATTERN.test(sku)) {
    errors.sku = "Use 3 to 24 uppercase letters, numbers, or hyphens.";
  } else if (
    products.some(
      (product) => product.id !== existingId && product.sku.toUpperCase() === sku,
    )
  ) {
    errors.sku = "That SKU is already used by another product.";
  }
  if (!Number.isInteger(input.priceCents) || input.priceCents <= 0) {
    errors.price = "Enter a price greater than $0.00.";
  } else if (input.priceCents > 5_000_000) {
    errors.price = "Price must be $50,000.00 or less.";
  }
  if (input.compareAtPriceCents !== null) {
    if (!Number.isInteger(input.compareAtPriceCents)) {
      errors.compareAtPrice = "Enter a valid compare-at price or leave it blank.";
    } else if (input.compareAtPriceCents <= input.priceCents) {
      errors.compareAtPrice = "Compare-at price must be higher than the selling price.";
    }
  }
  if (!Number.isInteger(input.stock) || input.stock < 0 || input.stock > 99999) {
    errors.stock = "Stock must be a whole number between 0 and 99,999.";
  }
  const shortDescription = input.shortDescription.trim();
  if (shortDescription.length < 20 || shortDescription.length > 220) {
    errors.shortDescription = "Short description must be 20 to 220 characters.";
  }
  const description = input.description.trim();
  if (description.length < 40 || description.length > 3000) {
    errors.description = "Description must be 40 to 3,000 characters.";
  }
  const features = input.features.map((feature) => feature.trim()).filter(Boolean);
  if (features.length < 1) {
    errors.featuresText = "Add at least one feature.";
  }
  const specs = input.specs.filter((spec) => spec.label.trim() && spec.value.trim());
  if (specs.length < 1) {
    errors.specsText = 'Add at least one spec as "Label: Value" on its own line.';
  }
  if (!input.image.startsWith("/images/")) {
    errors.image = "Choose an image from the product image library.";
  }
  return errors;
}

function cleanProductInput(input: ProductInput): ProductInput {
  return {
    ...input,
    name: input.name.trim(),
    sku: input.sku.trim().toUpperCase(),
    shortDescription: input.shortDescription.trim(),
    description: input.description.trim(),
    features: input.features.map((feature) => feature.trim()).filter(Boolean),
    specs: input.specs
      .map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() }))
      .filter((spec) => spec.label && spec.value),
    tags: Array.from(
      new Set(
        input.tags
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
      ),
    ).slice(0, 20),
  };
}

function buildActions(
  set: StoreApi<DemoState>["setState"],
  get: StoreApi<DemoState>["getState"],
): DemoActions {
  return {
    addToCart(productId, quantity = 1) {
      const state = get();
      const product = state.products.find((entry) => entry.id === productId);
      if (!product) return { ok: false, message: "That product is no longer available." };
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, message: "Enter a quantity of at least 1." };
      }
      if (product.stock <= 0) {
        return { ok: false, message: `${product.name} is out of stock.` };
      }
      const max = Math.min(product.stock, MAX_LINE_QUANTITY);
      const existing = state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
      if (existing >= max) {
        return {
          ok: false,
          message:
            product.stock < MAX_LINE_QUANTITY
              ? `You already have all ${max} available units in your cart.`
              : `You can add up to ${MAX_LINE_QUANTITY} units of this item per order.`,
        };
      }
      const requestedTotal = existing + quantity;
      const nextQuantity = Math.min(requestedTotal, max);
      const items =
        existing > 0
          ? state.cart.items.map((item) =>
              item.productId === productId ? { ...item, quantity: nextQuantity } : item,
            )
          : [...state.cart.items, { productId, quantity: nextQuantity }];
      set({ cart: { ...state.cart, items } });
      if (nextQuantity < requestedTotal) {
        return {
          ok: true,
          message: `Only ${max} units of ${product.name} can be added, so your cart was capped at ${nextQuantity}.`,
        };
      }
      return { ok: true, message: `Added ${quantity} x ${product.name} to your cart.` };
    },

    setCartQuantity(productId, quantity) {
      const state = get();
      const line = state.cart.items.find((item) => item.productId === productId);
      if (!line) return { ok: false, message: "That item is not in your cart." };
      if (!Number.isInteger(quantity)) {
        return { ok: false, message: "Enter a whole-number quantity." };
      }
      if (quantity <= 0) {
        const items = state.cart.items.filter((item) => item.productId !== productId);
        set({
          cart: {
            items,
            discountCode: items.length === 0 ? null : state.cart.discountCode,
          },
        });
        return { ok: true, message: "Item removed from cart." };
      }
      const product = state.products.find((entry) => entry.id === productId);
      if (!product || product.stock <= 0) {
        const items = state.cart.items.filter((item) => item.productId !== productId);
        set({
          cart: {
            items,
            discountCode: items.length === 0 ? null : state.cart.discountCode,
          },
        });
        return { ok: true, message: "That item is unavailable and was removed from your cart." };
      }
      const max = Math.min(product.stock, MAX_LINE_QUANTITY);
      const nextQuantity = Math.min(quantity, max);
      const items = state.cart.items.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQuantity } : item,
      );
      set({ cart: { ...state.cart, items } });
      if (nextQuantity < quantity) {
        return {
          ok: true,
          message:
            product.stock < MAX_LINE_QUANTITY
              ? `Only ${max} units are available; quantity set to ${nextQuantity}.`
              : `The per-order limit is ${MAX_LINE_QUANTITY}; quantity set to ${nextQuantity}.`,
        };
      }
      return { ok: true };
    },

    removeFromCart(productId) {
      const state = get();
      const items = state.cart.items.filter((item) => item.productId !== productId);
      set({
        cart: {
          items,
          discountCode: items.length === 0 ? null : state.cart.discountCode,
        },
      });
    },

    applyDiscount(rawCode) {
      const state = get();
      const { merchandiseSubtotalCents, itemCount } = getCartEligibility(
        state.cart.items,
        state.products,
      );
      if (itemCount === 0) {
        return { ok: false, message: "Add a product to your cart before applying a promo code." };
      }
      const validation = validateDiscountCode(rawCode, merchandiseSubtotalCents);
      if (!validation.ok) {
        return { ok: false, message: validation.message };
      }
      set({ cart: { ...state.cart, discountCode: validation.code } });
      const code = validation.code;
      const messages: Record<DiscountCode, string> = {
        VOLT10: "VOLT10 applied: 10% off your merchandise subtotal.",
        POWER25: "POWER25 applied: $25.00 off your merchandise subtotal.",
        FREESHIP: "FREESHIP applied: standard shipping is free.",
      };
      return { ok: true, message: `${messages[code]} Only one promo code can be used per order.` };
    },

    removeDiscount() {
      set({ cart: { ...get().cart, discountCode: null } });
    },

    clearCart() {
      set({ cart: { items: [], discountCode: null } });
    },

    register(input) {
      const state = get();
      const name = input.name.trim();
      const email = normalizeEmail(input.email);
      const phone = (input.phone ?? "").trim();
      const password = input.password;
      const fieldErrors: Record<string, string> = {};

      if (name.length < 2 || name.length > 80) {
        fieldErrors.name = "Enter your name (2 to 80 characters).";
      }
      if (!EMAIL_PATTERN.test(email)) {
        fieldErrors.email = "Enter a valid email address.";
      }
      if (phone) {
        const digits = phone.replace(/\D/g, "");
        if (!PHONE_CHARS_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) {
          fieldErrors.phone = "Enter a valid phone number (7 to 15 digits) or leave it blank.";
        }
      }
      if (password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        fieldErrors.password = "Use 8 or more characters with at least one letter and one number.";
      }
      if (Object.keys(fieldErrors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
      }
      if (state.users.some((user) => normalizeEmail(user.email) === email)) {
        const message = "An account with this email already exists. Sign in instead.";
        return { ok: false, message, fieldErrors: { email: message } };
      }

      const user: DemoUser = {
        id: makeId("usr"),
        name,
        email,
        phone,
        passwordDigest: createDemoPasswordDigest(password),
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      set({ users: [...state.users, user], sessionUserId: user.id });
      return { ok: true, message: "Your local demo account is ready." };
    },

    signIn(input) {
      const state = get();
      const email = normalizeEmail(input.email);
      const user = state.users.find((entry) => normalizeEmail(entry.email) === email);
      if (!user || !verifyDemoPassword(input.password, user.passwordDigest)) {
        return { ok: false, message: "Email or password is incorrect." };
      }
      set({ sessionUserId: user.id });
      return { ok: true, message: `Welcome back, ${user.name.split(" ")[0]}.` };
    },

    signOut() {
      set({ sessionUserId: null });
    },

    updateProfile(input) {
      const state = get();
      const user = state.users.find((entry) => entry.id === state.sessionUserId);
      if (!user) return { ok: false, message: "Sign in to update your profile." };

      const name = input.name.trim();
      const email = normalizeEmail(input.email);
      const phone = input.phone.trim();
      const fieldErrors: Record<string, string> = {};
      if (name.length < 2 || name.length > 80) fieldErrors.name = "Enter your name (2 to 80 characters).";
      if (!isValidEmail(email)) fieldErrors.email = "Enter a valid email address.";
      if (phone) {
        const digits = phone.replace(/\D/g, "");
        if (!PHONE_CHARS_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) {
          fieldErrors.phone = "Enter a valid phone number (7 to 15 digits) or leave it blank.";
        }
      }
      if (
        !fieldErrors.email &&
        state.users.some((entry) => entry.id !== user.id && normalizeEmail(entry.email) === email)
      ) {
        fieldErrors.email = "Another account already uses this email.";
      }
      if (Object.keys(fieldErrors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
      }
      set({
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, name, email, phone } : entry,
        ),
      });
      return { ok: true, message: "Profile updated." };
    },

    addAddress(input) {
      const state = get();
      const user = state.users.find((entry) => entry.id === state.sessionUserId);
      if (!user) return { ok: false, message: "Sign in to manage addresses." };
      const errors = validateSavedAddress(input);
      if (Object.keys(errors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: errors };
      }
      const newAddress: SavedAddress = {
        id: makeId("addr"),
        label: input.label.trim(),
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        street: input.street.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        postalCode: input.postalCode.trim(),
        country: input.country,
        isDefault: Boolean(input.isDefault),
      };
      const existingDefault = user.addresses.find((address) => address.isDefault);
      let addresses: SavedAddress[];
      if (newAddress.isDefault || !existingDefault) {
        addresses = normalizeAddressDefaults([...user.addresses, newAddress], newAddress.id);
      } else {
        addresses = [...user.addresses, newAddress];
      }
      set({
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, addresses } : entry,
        ),
      });
      return { ok: true, message: "Address saved.", addressId: newAddress.id };
    },

    updateAddress(addressId, input) {
      const state = get();
      const user = state.users.find((entry) => entry.id === state.sessionUserId);
      if (!user) return { ok: false, message: "Sign in to manage addresses." };
      const existing = user.addresses.find((address) => address.id === addressId);
      if (!existing) return { ok: false, message: "That address could not be found." };
      const errors = validateSavedAddress(input);
      if (Object.keys(errors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: errors };
      }
      const updated: SavedAddress = {
        ...existing,
        label: input.label.trim(),
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        street: input.street.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        postalCode: input.postalCode.trim(),
        country: input.country,
        isDefault: Boolean(input.isDefault) || existing.isDefault,
      };
      const previousDefaultId = user.addresses.find((address) => address.isDefault)?.id ?? null;
      let addresses = user.addresses.map((address) =>
        address.id === addressId ? updated : address,
      );
      if (input.isDefault) {
        addresses = normalizeAddressDefaults(addresses, addressId);
      } else {
        addresses = normalizeAddressDefaults(
          addresses,
          previousDefaultId === addressId ? addressId : previousDefaultId,
        );
      }
      set({
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, addresses } : entry,
        ),
      });
      return { ok: true, message: "Address updated." };
    },

    removeAddress(addressId) {
      const state = get();
      const user = state.users.find((entry) => entry.id === state.sessionUserId);
      if (!user) return { ok: false, message: "Sign in to manage addresses." };
      if (!user.addresses.some((address) => address.id === addressId)) {
        return { ok: false, message: "That address could not be found." };
      }
      const remaining = user.addresses.filter((address) => address.id !== addressId);
      const addresses = normalizeAddressDefaults(remaining);
      set({
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, addresses } : entry,
        ),
      });
      return { ok: true, message: "Address removed." };
    },

    setDefaultAddress(addressId) {
      const state = get();
      const user = state.users.find((entry) => entry.id === state.sessionUserId);
      if (!user) return { ok: false, message: "Sign in to manage addresses." };
      if (!user.addresses.some((address) => address.id === addressId)) {
        return { ok: false, message: "That address could not be found." };
      }
      const addresses = user.addresses.map((address) => ({
        ...address,
        isDefault: address.id === addressId,
      }));
      set({
        users: state.users.map((entry) =>
          entry.id === user.id ? { ...entry, addresses } : entry,
        ),
      });
      return { ok: true, message: "Default address updated." };
    },

    placeOrder(input) {
      const state = get();
      const result = buildOrder(
        {
          ...input,
          items: state.cart.items,
          discountCode: state.cart.discountCode,
          userId: state.sessionUserId,
        },
        state.products,
        state.orders.map((order) => order.orderNumber),
      );
      if (!result.ok) {
        return { ok: false, message: result.message, fieldErrors: result.errors };
      }
      const { order } = result;
      const quantities = new Map(order.items.map((item) => [item.productId, item.quantity]));
      const products = state.products.map((product) => {
        const purchased = quantities.get(product.id);
        if (!purchased) return product;
        return { ...product, stock: Math.max(0, product.stock - purchased) };
      });
      set({
        products,
        orders: [order, ...state.orders],
        cart: { items: [], discountCode: null },
        lastOrderId: order.orderNumber,
      });
      return {
        ok: true,
        message: "Order placed with demo checkout. No payment was collected.",
        orderNumber: order.orderNumber,
      };
    },

    adminSignIn(input) {
      const email = normalizeEmail(input.email);
      if (
        email !== normalizeEmail(ADMIN_EMAIL) ||
        !verifyDemoPassword(input.password, ADMIN_PASSWORD_DIGEST)
      ) {
        return { ok: false, message: "Admin email or password is incorrect." };
      }
      set({ adminSession: true });
      return { ok: true, message: "Signed in to the local demo admin." };
    },

    adminSignOut() {
      set({ adminSession: false });
    },

    addProduct(input) {
      const state = get();
      if (!state.adminSession) {
        return { ok: false, message: "An admin demo session is required." };
      }
      const errors = validateProductInput(input, state.products);
      if (Object.keys(errors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: errors };
      }
      const clean = cleanProductInput(input);
      const slug = createUniqueSlug(clean.name, state.products.map((product) => product.slug));
      const product: Product = {
        id: makeId("prd"),
        slug,
        name: clean.name,
        sku: clean.sku,
        category: clean.category,
        brand: clean.brand,
        priceCents: clean.priceCents,
        compareAtPriceCents: clean.compareAtPriceCents,
        stock: clean.stock,
        shortDescription: clean.shortDescription,
        description: clean.description,
        features: clean.features,
        specs: clean.specs,
        images: [
          {
            src: clean.image,
            alt: `${clean.name} product photo`,
            label: "Product view",
          },
        ],
        rating: 0,
        reviewCount: 0,
        reviews: [],
        isNew: clean.isNew,
        isBestSeller: clean.isBestSeller,
        isFeatured: clean.isFeatured,
        popularity: 50,
        createdAt: new Date().toISOString(),
        tags: clean.tags,
      };
      set({ products: [...state.products, product] });
      return {
        ok: true,
        message: `Created ${product.name}. It is now live in the local demo catalog.`,
        productId: product.id,
        slug: product.slug,
      };
    },

    updateProduct(productId, input) {
      const state = get();
      if (!state.adminSession) {
        return { ok: false, message: "An admin demo session is required." };
      }
      const existing = state.products.find((product) => product.id === productId);
      if (!existing) return { ok: false, message: "That product could not be found." };
      const errors = validateProductInput(input, state.products, productId);
      if (Object.keys(errors).length > 0) {
        return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: errors };
      }
      const clean = cleanProductInput(input);
      const imageChanged = clean.image !== existing.images[0]?.src;
      const images = imageChanged
        ? [{ src: clean.image, alt: `${clean.name} product photo`, label: "Product view" }]
        : existing.images.map((image, index) =>
            index === 0 ? { ...image, alt: `${clean.name} product photo` } : image,
          );
      const updated: Product = {
        ...existing,
        name: clean.name,
        sku: clean.sku,
        category: clean.category,
        brand: clean.brand,
        priceCents: clean.priceCents,
        compareAtPriceCents: clean.compareAtPriceCents,
        stock: clean.stock,
        shortDescription: clean.shortDescription,
        description: clean.description,
        features: clean.features,
        specs: clean.specs,
        images,
        isNew: clean.isNew,
        isBestSeller: clean.isBestSeller,
        isFeatured: clean.isFeatured,
        tags: clean.tags,
      };
      const products = state.products.map((product) =>
        product.id === productId ? updated : product,
      );
      set({ products, cart: sanitizeCart(state.cart, products) });
      return { ok: true, message: `Updated ${updated.name}. Cart quantities were rechecked against stock.` };
    },

    deleteProduct(productId) {
      const state = get();
      if (!state.adminSession) {
        return { ok: false, message: "An admin demo session is required." };
      }
      const existing = state.products.find((product) => product.id === productId);
      if (!existing) return { ok: false, message: "That product could not be found." };
      const products = state.products.filter((product) => product.id !== productId);
      set({ products, cart: sanitizeCart(state.cart, products) });
      return {
        ok: true,
        message: `Deleted ${existing.name}. Existing orders keep their item snapshots.`,
      };
    },

    updateOrderStatus(orderNumber, status) {
      const state = get();
      if (!state.adminSession) {
        return { ok: false, message: "An admin demo session is required." };
      }
      if (!isOrderStatus(status)) {
        return { ok: false, message: "Unknown order status." };
      }
      const existing = state.orders.find(
        (order) => order.orderNumber === orderNumber || order.id === orderNumber,
      );
      if (!existing) return { ok: false, message: "That order could not be found." };
      const update = applyOrderStatus(existing, status);
      if (!update.ok) return { ok: false, message: update.message };
      set({
        orders: state.orders.map((order) =>
          order.id === existing.id ? update.order : order,
        ),
      });
      return { ok: true, message: `Order ${existing.orderNumber} marked ${status}. Stock levels were not changed.` };
    },

    resetDemo() {
      set(createInitialData());
    },
  };
}

export function createDemoStore(options: DemoStoreOptions = {}) {
  const allowPersist = options.persist !== false;
  const initial = createInitialData(options.now ?? new Date());
  return createStore<DemoState>()(
    persist(
      (set, get) => ({
        ...initial,
        ...buildActions(set, get),
      }),
      {
        name: STORAGE_KEY,
        version: STORE_VERSION,
        skipHydration: true,
        storage: createJSONStorage(() =>
          allowPersist && typeof window !== "undefined" ? window.localStorage : memoryStorage,
        ),
        partialize: (state): PersistedDemoData => ({
          products: state.products,
          cart: state.cart,
          users: state.users,
          sessionUserId: state.sessionUserId,
          adminSession: state.adminSession,
          orders: state.orders,
          lastOrderId: state.lastOrderId,
        }),
      },
    ),
  );
}

export const demoStore = createDemoStore();

export function getDemoState(): DemoState {
  return demoStore.getState();
}
