import { describe, expect, it } from "vitest";
import type { AddressInput, Order, PlaceOrderInput, Product, ProductInput } from "@/types";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_USER_ID,
} from "@/data/users";
import { computePricing } from "@/lib/pricing";
import { createDemoStore } from "@/store/demo-store";

const NOW = new Date("2026-12-29T18:00:00.000Z");

function makeStore() {
  return createDemoStore({ persist: false, now: NOW });
}

type TestStore = ReturnType<typeof makeStore>;

function productBySlug(store: TestStore, slug: string): Product {
  const found = store.getState().products.find((product) => product.slug === slug);
  if (!found) throw new Error(`Missing product: ${slug}`);
  return found;
}

function signInAdmin(store: TestStore) {
  const result = store.getState().adminSignIn({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  expect(result.ok).toBe(true);
}

const newAddress: AddressInput = {
  label: "Job Site",
  fullName: "Alex Morgan",
  phone: "(206) 555-0199",
  street: "900 Rainier Avenue S",
  city: "Seattle",
  state: "WA",
  postalCode: "98144",
  country: "United States",
  isDefault: false,
};

const orderInput = (): PlaceOrderInput => ({
  customer: { name: "Alex Morgan", email: DEMO_EMAIL, phone: "(206) 555-0142" },
  shippingAddress: {
    fullName: "Alex Morgan",
    phone: "(206) 555-0142",
    street: "4821 Harbor Avenue SW",
    city: "Seattle",
    state: "WA",
    postalCode: "98116",
    country: "United States",
  },
  shippingMethod: "standard",
});

const baseProductInput: ProductInput = {
  name: "Test Bench Power Supply, 30V 10A",
  category: "electrical-tools",
  brand: "phaselab",
  sku: "PL-TEST-PS3010",
  priceCents: 15900,
  compareAtPriceCents: null,
  stock: 12,
  shortDescription: "Adjustable bench power supply for electronics labs and repair benches.",
  description:
    "A compact single-output bench power supply with coarse and fine voltage controls, current limiting and a clear LED readout for lab and repair work.",
  features: ["30V / 10A single output", "Adjustable current limit", "LED voltage and current display"],
  specs: [
    { label: "Output voltage", value: "0–30 V DC" },
    { label: "Output current", value: "0–10 A" },
  ],
  image: "/images/categories/electrical-tools.jpg",
  isNew: true,
  isBestSeller: false,
  isFeatured: false,
  tags: ["power supply", "bench"],
};

describe("cart actions", () => {
  it("adds, merges, updates and removes lines with stock limits", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    const smartSwitch = productBySlug(store, "lumatouch-smart-light-switch");
    const gearMotor = productBySlug(store, "right-angle-gear-motor");

    expect(store.getState().addToCart(mcb.id, 2).ok).toBe(true);
    const merged = store.getState().addToCart(mcb.id, 1);
    expect(merged.ok).toBe(true);
    expect(store.getState().cart.items).toEqual([{ productId: mcb.id, quantity: 3 }]);

    const capped = store.getState().addToCart(smartSwitch.id, 10);
    expect(capped.ok).toBe(true);
    expect(capped.message).toContain("capped at 5");
    expect(store.getState().cart.items.find((item) => item.productId === smartSwitch.id)?.quantity).toBe(5);

    const more = store.getState().addToCart(smartSwitch.id, 1);
    expect(more.ok).toBe(false);
    expect(more.message).toContain("all 5 available units");

    const outOfStock = store.getState().addToCart(gearMotor.id, 1);
    expect(outOfStock.ok).toBe(false);
    expect(outOfStock.message).toContain("out of stock");

    expect(store.getState().addToCart("missing", 1).ok).toBe(false);
    expect(store.getState().addToCart(mcb.id, 0).ok).toBe(false);
    expect(store.getState().addToCart(mcb.id, 1.5).ok).toBe(false);

    expect(store.getState().setCartQuantity(smartSwitch.id, 2).ok).toBe(true);
    expect(store.getState().cart.items.find((item) => item.productId === smartSwitch.id)?.quantity).toBe(2);

    const clamped = store.getState().setCartQuantity(smartSwitch.id, 99);
    expect(clamped.ok).toBe(true);
    expect(store.getState().cart.items.find((item) => item.productId === smartSwitch.id)?.quantity).toBe(5);

    expect(store.getState().setCartQuantity(mcb.id, 0).ok).toBe(true);
    expect(store.getState().cart.items.map((item) => item.productId)).toEqual([smartSwitch.id]);
    expect(store.getState().setCartQuantity(mcb.id, 2).ok).toBe(false);
    expect(store.getState().setCartQuantity(smartSwitch.id, 1.2).ok).toBe(false);

    store.getState().removeFromCart(smartSwitch.id);
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it("caps additions at the per-order limit when stock is higher", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    const result = store.getState().addToCart(mcb.id, 200);
    expect(result.ok).toBe(true);
    expect(result.message).toContain("capped at 99");
    expect(store.getState().cart.items[0].quantity).toBe(99);
    expect(store.getState().addToCart(mcb.id, 1).message).toContain("up to 99 units");
  });

  it("applies one discount at a time and validates thresholds", () => {
    const store = makeStore();
    expect(store.getState().applyDiscount("VOLT10").ok).toBe(false);

    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    store.getState().addToCart(mcb.id, 1);
    const low = store.getState().applyDiscount("power25");
    expect(low.ok).toBe(false);
    expect(low.message).toContain("$200.00");
    expect(store.getState().cart.discountCode).toBeNull();

    const applied = store.getState().applyDiscount(" volt10 ");
    expect(applied.ok).toBe(true);
    expect(store.getState().cart.discountCode).toBe("VOLT10");

    expect(store.getState().applyDiscount("FREESHIP").ok).toBe(true);
    expect(store.getState().cart.discountCode).toBe("FREESHIP");

    const bad = store.getState().applyDiscount("SAVE50");
    expect(bad.ok).toBe(false);
    expect(store.getState().cart.discountCode).toBe("FREESHIP");

    store.getState().addToCart(mcb.id, 10); // 11 * 18.50 = 203.50
    expect(store.getState().applyDiscount("POWER25").ok).toBe(true);
    expect(store.getState().cart.discountCode).toBe("POWER25");

    store.getState().setCartQuantity(mcb.id, 2); // below $200 threshold
    expect(store.getState().cart.discountCode).toBe("POWER25");
    const totals = computePricing(
      store.getState().cart.items,
      store.getState().products,
      store.getState().cart.discountCode,
    );
    expect(totals.discountNotAppliedReason).not.toBeNull();
    expect(store.getState().applyDiscount("POWER25").ok).toBe(false);

    store.getState().removeDiscount();
    expect(store.getState().cart.discountCode).toBeNull();

    store.getState().applyDiscount("VOLT10");
    store.getState().clearCart();
    expect(store.getState().cart).toEqual({ items: [], discountCode: null });
  });
});

describe("demo account authentication", () => {
  it("signs in the seeded demo user and rejects bad credentials", () => {
    const store = makeStore();
    expect(store.getState().sessionUserId).toBeNull();
    expect(store.getState().signIn({ email: DEMO_EMAIL, password: "wrong" }).ok).toBe(false);
    expect(store.getState().signIn({ email: "nobody@example.com", password: DEMO_PASSWORD }).ok).toBe(false);
    const ok = store.getState().signIn({ email: DEMO_EMAIL.toUpperCase(), password: DEMO_PASSWORD });
    expect(ok.ok).toBe(true);
    expect(store.getState().sessionUserId).toBe(DEMO_USER_ID);
    store.getState().signOut();
    expect(store.getState().sessionUserId).toBeNull();
  });

  it("registers a local demo account with validation and duplicate-email protection", () => {
    const store = makeStore();
    const invalid = store.getState().register({
      name: "A",
      email: "nope",
      phone: "abc",
      password: "short",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors?.name).toBeDefined();
      expect(invalid.fieldErrors?.email).toBeDefined();
      expect(invalid.fieldErrors?.phone).toBeDefined();
      expect(invalid.fieldErrors?.password).toBeDefined();
    }

    const lettersOnly = store.getState().register({
      name: "Jamie Fox",
      email: "jamie@example.com",
      password: "abcdefghij",
    });
    expect(lettersOnly.ok).toBe(false);

    const ok = store.getState().register({
      name: "Jamie Fox",
      email: "Jamie.Fox@Example.com",
      phone: "(415) 555-0123",
      password: "TradePass2026",
    });
    expect(ok.ok).toBe(true);
    const state = store.getState();
    expect(state.users).toHaveLength(2);
    const created = state.users.find((user) => user.email === "jamie.fox@example.com");
    expect(created).toBeDefined();
    expect(created?.passwordDigest).not.toContain("TradePass2026");
    expect(created?.addresses).toEqual([]);
    expect(state.sessionUserId).toBe(created?.id);

    store.getState().signOut();
    expect(store.getState().signIn({ email: "jamie.fox@example.com", password: "TradePass2026" }).ok).toBe(true);

    const duplicate = store.getState().register({
      name: "Other Person",
      email: "JAMIE.FOX@example.com",
      password: "AnotherPass2026",
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.fieldErrors?.email).toContain("already exists");
  });

  it("updates profile with session and uniqueness checks", () => {
    const store = makeStore();
    expect(store.getState().updateProfile({ name: "X Y", email: "x@example.com", phone: "" }).ok).toBe(false);

    store.getState().signIn({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    expect(
      store.getState().updateProfile({ name: "Alex Morgan", email: "bad", phone: "12" }).ok,
    ).toBe(false);
    const updated = store.getState().updateProfile({
      name: "Alex Morgan-Reed",
      email: "alex.reed@example.com",
      phone: "(206) 555-0190",
    });
    expect(updated.ok).toBe(true);
    const demo = store.getState().users.find((user) => user.id === DEMO_USER_ID);
    expect(demo?.name).toBe("Alex Morgan-Reed");
    expect(demo?.email).toBe("alex.reed@example.com");
    expect(demo?.phone).toBe("(206) 555-0190");
  });
});

describe("address book", () => {
  it("adds, edits, defaults and removes addresses for the signed-in user", () => {
    const store = makeStore();
    expect(store.getState().addAddress(newAddress).ok).toBe(false);

    store.getState().signIn({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    expect(store.getState().users.find((user) => user.id === DEMO_USER_ID)?.addresses).toHaveLength(2);

    const invalid = store.getState().addAddress({ ...newAddress, label: "X", postalCode: "!" });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors?.label).toBeDefined();
      expect(invalid.fieldErrors?.postalCode).toBeDefined();
    }

    const added = store.getState().addAddress(newAddress);
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const { addressId } = added;
    let addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses).toHaveLength(3);
    expect(addresses.filter((address) => address.isDefault).map((address) => address.id)).toEqual([
      "addr_demo_home",
    ]);

    const second = store.getState().addAddress({ ...newAddress, label: "Overflow", isDefault: true });
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses.filter((address) => address.isDefault).map((address) => address.id)).toEqual([
      second.addressId,
    ]);

    const edited = store.getState().updateAddress(addressId, {
      ...newAddress,
      label: "Main Site",
      street: "901 Rainier Avenue S",
      isDefault: true,
    });
    expect(edited.ok).toBe(true);
    addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses.find((address) => address.id === addressId)).toMatchObject({
      label: "Main Site",
      street: "901 Rainier Avenue S",
      isDefault: true,
    });
    expect(addresses.filter((address) => address.isDefault)).toHaveLength(1);

    const unset = store.getState().updateAddress(addressId, { ...newAddress, label: "Main Site", isDefault: false });
    expect(unset.ok).toBe(true);
    addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses.find((address) => address.id === addressId)?.isDefault).toBe(true);

    expect(store.getState().setDefaultAddress("addr_demo_home").ok).toBe(true);
    addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses.filter((address) => address.isDefault).map((address) => address.id)).toEqual([
      "addr_demo_home",
    ]);
    expect(store.getState().setDefaultAddress("missing").ok).toBe(false);

    expect(store.getState().removeAddress("addr_demo_home").ok).toBe(true);
    addresses = store.getState().users.find((user) => user.id === DEMO_USER_ID)!.addresses;
    expect(addresses.filter((address) => address.isDefault)).toHaveLength(1);
    expect(store.getState().removeAddress("missing").ok).toBe(false);
    expect(store.getState().updateAddress("missing", newAddress).ok).toBe(false);
  });
});

describe("checkout and order placement", () => {
  it("requires contact and valid items, then places an order atomically", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    const inverter = productBySlug(store, "hybrid-solar-inverter-5kw");

    expect(store.getState().placeOrder(orderInput()).ok).toBe(false);

    store.getState().signIn({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    store.getState().addToCart(mcb.id, 2);
    store.getState().addToCart(inverter.id, 1);
    store.getState().applyDiscount("VOLT10");

    const invalidContact = store.getState().placeOrder({
      ...orderInput(),
      customer: { name: "", email: "bad", phone: "" },
    });
    expect(invalidContact.ok).toBe(false);
    if (!invalidContact.ok) expect(invalidContact.fieldErrors?.["customer.email"]).toBeDefined();
    expect(store.getState().orders).toHaveLength(12);
    expect(store.getState().cart.items).toHaveLength(2);

    const expectedTotals = computePricing(
      store.getState().cart.items,
      store.getState().products,
      "VOLT10",
      "standard",
    );
    const placed = store.getState().placeOrder({ ...orderInput(), shippingMethod: "express" });
    expect(placed.ok).toBe(true);
    if (!placed.ok) return;
    expect(placed.orderNumber).toMatch(/^VE-\d{6}-[A-Z2-9]{4}$/);

    const state = store.getState();
    expect(state.cart).toEqual({ items: [], discountCode: null });
    expect(state.lastOrderId).toBe(placed.orderNumber);
    expect(state.orders).toHaveLength(13);
    const order = state.orders[0];
    expect(order.orderNumber).toBe(placed.orderNumber);
    expect(order.userId).toBe(DEMO_USER_ID);
    expect(order.status).toBe("Processing");
    expect(order.discountCode).toBe("VOLT10");
    expect(order.shippingMethod).toBe("express");
    expect(order.shippingCents).toBe(4999);
    expect(order.items).toHaveLength(2);
    expect(order.merchandiseSubtotalCents).toBe(1850 * 2 + 129500);
    expect(order.discountCents).toBe(expectedTotals.discountCents);
    expect(order.taxCents).toBe(
      Math.round((order.merchandiseSubtotalCents - order.discountCents) * 0.0825),
    );
    expect(order.totalCents).toBe(
      order.merchandiseSubtotalCents - order.discountCents + 4999 + order.taxCents,
    );

    expect(productBySlug(store, "din-rail-miniature-circuit-breaker").stock).toBe(138);
    expect(productBySlug(store, "hybrid-solar-inverter-5kw").stock).toBe(8);
    expect(productBySlug(store, "vx-820-digital-multimeter").stock).toBe(44);

    expect(store.getState().placeOrder(orderInput()).ok).toBe(false);
  });

  it("rejects a stale cart when stock changed elsewhere and leaves state untouched", () => {
    const store = makeStore();
    const smartSwitch = productBySlug(store, "lumatouch-smart-light-switch");
    store.getState().addToCart(smartSwitch.id, 4);
    const before = store.getState();

    const staleProducts = before.products.map((product) =>
      product.id === smartSwitch.id ? { ...product, stock: 2 } : product,
    );
    store.setState({ products: staleProducts });

    const result = store.getState().placeOrder(orderInput());
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("only 2 units are in stock");
      expect(result.fieldErrors?.items).toContain("only 2 units are in stock");
    }
    const after = store.getState();
    expect(after.cart.items).toEqual([{ productId: smartSwitch.id, quantity: 4 }]);
    expect(after.orders).toHaveLength(12);
    expect(after.lastOrderId).toBeNull();
    expect(after.products.find((product) => product.id === smartSwitch.id)?.stock).toBe(2);
  });

  it("rejects an ineligible discount code during placement", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    store.getState().addToCart(mcb.id, 2);
    store.setState({ cart: { ...store.getState().cart, discountCode: "POWER25" } });
    const result = store.getState().placeOrder(orderInput());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors?.discount).toContain("$200.00");
    expect(store.getState().orders).toHaveLength(12);
  });

  it("lets guests place orders without linking them to a user", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    store.getState().addToCart(mcb.id, 1);
    const result = store.getState().placeOrder(orderInput());
    expect(result.ok).toBe(true);
    expect(store.getState().orders[0].userId).toBeNull();
    expect(store.getState().orders[0].customer.email).toBe(DEMO_EMAIL);
  });
});

describe("admin demo session and catalog management", () => {
  it("gates admin actions behind the demo admin sign-in", () => {
    const store = makeStore();
    expect(store.getState().addProduct(baseProductInput).ok).toBe(false);
    expect(store.getState().updateProduct("prd_001", baseProductInput).ok).toBe(false);
    expect(store.getState().deleteProduct("prd_001").ok).toBe(false);
    expect(store.getState().updateOrderStatus("VE-10004", "Shipped").ok).toBe(false);

    expect(store.getState().adminSignIn({ email: ADMIN_EMAIL, password: "nope" }).ok).toBe(false);
    expect(store.getState().adminSession).toBe(false);

    signInAdmin(store);
    expect(store.getState().adminSession).toBe(true);
    expect(store.getState().sessionUserId).toBeNull();

    store.getState().adminSignOut();
    expect(store.getState().adminSession).toBe(false);
    expect(store.getState().addProduct(baseProductInput).ok).toBe(false);
  });

  it("creates products with unique slugs, validation and normalized input", () => {
    const store = makeStore();
    signInAdmin(store);

    const invalidData: ProductInput = {
      ...baseProductInput,
      name: "X",
      sku: "bad sku!",
      priceCents: 0,
      compareAtPriceCents: 0,
      stock: -1,
      shortDescription: "too short",
      description: "too short",
      features: [],
      specs: [],
      image: "http://example.com/x.jpg",
    };
    const invalid = store.getState().addProduct(invalidData);
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors).toMatchObject({
        name: expect.any(String),
        sku: expect.any(String),
        price: expect.any(String),
        compareAtPrice: expect.any(String),
        stock: expect.any(String),
        shortDescription: expect.any(String),
        description: expect.any(String),
        featuresText: expect.any(String),
        specsText: expect.any(String),
        image: expect.any(String),
      });
    }

    const created = store.getState().addProduct({
      ...baseProductInput,
      sku: " pl-test-ps3010 ",
      tags: ["Power Supply", "bench", "power supply"],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.slug).toBe("test-bench-power-supply-30v-10a");
    const product = store.getState().products.find((entry) => entry.id === created.productId);
    expect(product).toMatchObject({
      sku: "PL-TEST-PS3010",
      priceCents: 15900,
      slug: "test-bench-power-supply-30v-10a",
      rating: 0,
      reviewCount: 0,
      reviews: [],
      popularity: 50,
      isNew: true,
      isFeatured: false,
    });
    expect(product?.images).toHaveLength(1);
    expect(product?.tags).toEqual(["power supply", "bench"]);
    expect(store.getState().products).toHaveLength(29);

    const duplicateSku = store.getState().addProduct({ ...baseProductInput, name: "Different Product Name", sku: "pl-test-ps3010" });
    expect(duplicateSku.ok).toBe(false);
    if (!duplicateSku.ok) expect(duplicateSku.fieldErrors?.sku).toContain("already used");

    const sameName = store.getState().addProduct({ ...baseProductInput, name: "Test Bench Power Supply, 30V 10A", sku: "PL-TEST-PS3011" });
    expect(sameName.ok).toBe(true);
    if (sameName.ok) expect(sameName.slug).toBe("test-bench-power-supply-30v-10a-2");
  });

  it("updates products, preserves galleries unless the image changes, and sanitizes the cart", () => {
    const store = makeStore();
    const mcb = productBySlug(store, "din-rail-miniature-circuit-breaker");
    const preEdit: ProductInput = {
      name: mcb.name,
      category: mcb.category,
      brand: mcb.brand,
      sku: mcb.sku,
      priceCents: mcb.priceCents,
      compareAtPriceCents: mcb.compareAtPriceCents,
      stock: mcb.stock,
      shortDescription: mcb.shortDescription,
      description: mcb.description,
      features: mcb.features,
      specs: mcb.specs,
      image: mcb.images[0].src,
      isNew: mcb.isNew,
      isBestSeller: mcb.isBestSeller,
      isFeatured: mcb.isFeatured,
      tags: mcb.tags,
    };
    signInAdmin(store);
    expect(
      store.getState().updateProduct("missing", preEdit).ok,
    ).toBe(false);

    store.getState().addToCart(mcb.id, 10);
    const edited = store.getState().updateProduct(mcb.id, {
      ...preEdit,
      name: "DIN-Rail Miniature Circuit Breaker, 1-Pole 20A (Rev B)",
      priceCents: 2000,
      stock: 3,
    });
    expect(edited.ok).toBe(true);
    const updated = store.getState().products.find((product) => product.id === mcb.id)!;
    expect(updated.name).toContain("Rev B");
    expect(updated.slug).toBe(mcb.slug);
    expect(updated.priceCents).toBe(2000);
    expect(updated.stock).toBe(3);
    expect(updated.images).toHaveLength(3);
    expect(updated.images[0].alt).toBe("DIN-Rail Miniature Circuit Breaker, 1-Pole 20A (Rev B) product photo");
    expect(store.getState().cart.items).toEqual([{ productId: mcb.id, quantity: 3 }]);

    const withStock = store.getState().updateProduct(mcb.id, { ...preEdit, name: updated.name, priceCents: 2000, stock: 30 });
    expect(withStock.ok).toBe(true);
    expect(store.getState().cart.items[0].quantity).toBe(3);

    const imageChanged = store.getState().updateProduct(mcb.id, {
      ...preEdit,
      name: updated.name,
      priceCents: 2000,
      stock: 30,
      image: "/images/categories/circuit-protection.jpg",
    });
    expect(imageChanged.ok).toBe(true);
    const newImages = store.getState().products.find((product) => product.id === mcb.id)!.images;
    expect(newImages).toHaveLength(1);
    expect(newImages[0].src).toBe("/images/categories/circuit-protection.jpg");

    const badCompare = store.getState().updateProduct(mcb.id, {
      ...preEdit,
      name: updated.name,
      priceCents: 3000,
      compareAtPriceCents: 3000,
    });
    expect(badCompare.ok).toBe(false);
    if (!badCompare.ok) expect(badCompare.fieldErrors?.compareAtPrice).toBeDefined();
  });

  it("deletes products, removes them from carts and keeps order snapshots", () => {
    const store = makeStore();
    signInAdmin(store);
    const created = store.getState().addProduct(baseProductInput);
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    store.getState().addToCart(created.productId, 2);
    expect(store.getState().cart.items).toHaveLength(1);

    const deleted = store.getState().deleteProduct(created.productId);
    expect(deleted.ok).toBe(true);
    expect(store.getState().products).toHaveLength(28);
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().deleteProduct(created.productId).ok).toBe(false);

    const sampleOrder = store.getState().orders.find((order) => order.orderNumber === "VE-10001")!;
    expect(sampleOrder.items[0].name).toBe("DIN-Rail Miniature Circuit Breaker, 1-Pole 20A");
    expect(store.getState().deleteProduct(sampleOrder.items[0].productId).ok).toBe(true);
    const after = store.getState().orders.find((order) => order.orderNumber === "VE-10001")!;
    expect(after.items[0]).toEqual(sampleOrder.items[0]);
  });

  it("updates order status without changing stock or order snapshots", () => {
    const store = makeStore();
    signInAdmin(store);
    const beforeOrder = store.getState().orders.find((order) => order.orderNumber === "VE-10004")!;
    const productId = beforeOrder.items[0].productId;
    const stockBefore = store.getState().products.find((product) => product.id === productId)!.stock;
    const revenueBefore = beforeOrder.totalCents;
    const pricesBefore = store.getState().products.map((product) => [product.id, product.priceCents]);

    const updated = store.getState().updateOrderStatus("VE-10004", "Shipped");
    expect(updated.ok).toBe(true);
    const afterOrder = store.getState().orders.find((order) => order.orderNumber === "VE-10004")!;
    expect(afterOrder.status).toBe("Shipped");
    expect(afterOrder.statusHistory).toHaveLength(beforeOrder.statusHistory.length + 1);
    expect(afterOrder.statusHistory.at(-1)?.status).toBe("Shipped");
    expect(afterOrder.totalCents).toBe(revenueBefore);
    expect(store.getState().products.find((product) => product.id === productId)!.stock).toBe(stockBefore);
    expect(store.getState().products.map((product) => [product.id, product.priceCents])).toEqual(pricesBefore);

    const same = store.getState().updateOrderStatus("VE-10004", "Shipped");
    expect(same.ok).toBe(false);
    expect(store.getState().updateOrderStatus("VE-99999", "Packed").ok).toBe(false);
    expect(store.getState().updateOrderStatus("VE-10004", "Lost" as never).ok).toBe(false);

    const cancelled = store.getState().updateOrderStatus("VE-10006", "Cancelled");
    expect(cancelled.ok).toBe(true);
    const productAfterCancel = store.getState().products.find((product) => product.id === beforeOrder.items[0].productId)!;
    expect(productAfterCancel.stock).toBe(stockBefore);
  });
});

describe("reset demo", () => {
  it("restores all local data and clears sessions", () => {
    const store = makeStore();
    store.getState().addToCart(productBySlug(store, "lumen-core-a19-led-bulb").id, 3);
    store.getState().signIn({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    signInAdmin(store);
    store.getState().deleteProduct("prd_001");
    store.getState().updateOrderStatus("VE-10004", "Packed");
    store.getState().register({
      name: "Jamie Fox",
      email: "jamie@example.com",
      password: "TradePass2026",
    });
    expect(store.getState().products).toHaveLength(27);
    expect(store.getState().users).toHaveLength(2);

    store.getState().resetDemo();
    const state = store.getState();
    expect(state.products).toHaveLength(28);
    expect(state.orders).toHaveLength(12);
    expect(state.orders.find((order) => order.orderNumber === "VE-10004")?.status).toBe("Processing");
    expect(state.cart).toEqual({ items: [], discountCode: null });
    expect(state.sessionUserId).toBeNull();
    expect(state.adminSession).toBe(false);
    expect(state.lastOrderId).toBeNull();
    expect(state.users).toHaveLength(1);
    expect(state.orders.every((order: Order) => order.isSample)).toBe(true);
    expect(productBySlug(store, "din-rail-miniature-circuit-breaker").stock).toBe(140);
  });
});
