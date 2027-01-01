"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useToast } from "@/components/providers/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-controls";
import { COUNTRIES } from "@/data/users";
import { formatCurrency, pluralize } from "@/lib/format";
import { SHIPPING_METHOD_IDS, SHIPPING_OPTIONS, computePricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import {
  checkoutDefaultValues,
  checkoutSchema,
  type CheckoutFormInput,
  type CheckoutFormValues,
} from "@/lib/validation";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";
import type { CartState, DemoUser, Product, SavedAddress, ShippingMethodId } from "@/types";

const KNOWN_ERROR_PATHS = [
  "customer.name",
  "customer.email",
  "customer.phone",
  "shipping.fullName",
  "shipping.phone",
  "shipping.street",
  "shipping.city",
  "shipping.state",
  "shipping.postalCode",
  "shipping.country",
] as const;

function addressToShipping(address: SavedAddress): CheckoutFormInput["shipping"] {
  return {
    fullName: address.fullName,
    phone: address.phone,
    street: address.street,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
  };
}

function buildInitialValues(user: DemoUser | null): CheckoutFormInput {
  const defaultAddress = user?.addresses.find((address) => address.isDefault) ?? user?.addresses[0];
  return {
    customer: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone || defaultAddress?.phone || "",
    },
    shipping: defaultAddress
      ? addressToShipping(defaultAddress)
      : { ...checkoutDefaultValues.shipping },
    shippingMethod: "standard",
    customerNote: "",
  };
}

function StepHeader({
  step,
  id,
  title,
  aside,
}: {
  step: number;
  id: string;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-4 sm:px-6">
      <h2
        id={id}
        className="flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.015em] text-ink"
      >
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-volt font-mono text-[11px] font-semibold text-white"
          aria-hidden="true"
        >
          {step}
        </span>
        {title}
      </h2>
      {aside ?? (
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
          {String(step).padStart(2, "0")} / 04
        </span>
      )}
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]" aria-hidden="true">
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-2xl bg-amber-50" />
        <div className="h-64 animate-pulse rounded-[24px] bg-slate-200" />
        <div className="h-96 animate-pulse rounded-[24px] bg-slate-200" />
        <div className="h-40 animate-pulse rounded-[24px] bg-slate-100" />
      </div>
      <div className="h-[520px] animate-pulse rounded-[28px] bg-slate-200" />
    </div>
  );
}

function CheckoutEmpty() {
  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
        aria-hidden="true"
      />
      <div className="relative flex items-start gap-5">
        <span className="hidden size-16 shrink-0 items-center justify-center rounded-[22px] bg-mist text-volt-deep sm:flex">
          <ShoppingCart size={28} aria-hidden="true" />
        </span>
        <div>
          <p className="eyebrow text-volt-deep">Checkout / empty cart</p>
          <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
            Your cart is empty
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Add at least one product before heading to the demo checkout. Everything you add is saved
            in this browser.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink href="/shop">
              Browse the shop
              <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/cart" variant="outline">
              Back to cart
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderPlacedPanel({ orderNumber }: { orderNumber: string }) {
  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
      <span className="flex size-14 items-center justify-center rounded-[20px] bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
        <CircleCheck size={28} aria-hidden="true" />
      </span>
      <p className="eyebrow mt-6 text-volt-deep">Order desk / Complete</p>
      <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink">
        Order {orderNumber} placed
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        No payment was collected. Taking you to the confirmation page now…
      </p>
      <ButtonLink
        href={`/order-confirmation?order=${encodeURIComponent(orderNumber)}`}
        variant="primary"
        className="mt-6"
      >
        View order confirmation
        <ArrowRight size={16} aria-hidden="true" />
      </ButtonLink>
    </div>
  );
}

export function CheckoutView() {
  const hydrated = useStoreHydrated();
  const cart = useDemoStore((state) => state.cart);
  const products = useDemoStore((state) => state.products);
  const currentUser = useDemoStore((state) =>
    state.sessionUserId ? (state.users.find((user) => user.id === state.sessionUserId) ?? null) : null,
  );
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);

  if (!hydrated) return <CheckoutSkeleton />;
  if (placedOrderNumber) return <OrderPlacedPanel orderNumber={placedOrderNumber} />;

  const preview = computePricing(cart.items, products, cart.discountCode, "standard");
  if (preview.lines.length === 0) return <CheckoutEmpty />;

  return (
    <CheckoutForm
      key={currentUser?.id ?? "guest"}
      cart={cart}
      products={products}
      currentUser={currentUser}
      onOrderPlaced={setPlacedOrderNumber}
    />
  );
}

interface CheckoutFormProps {
  cart: CartState;
  products: Product[];
  currentUser: DemoUser | null;
  onOrderPlaced: (orderNumber: string) => void;
}

function CheckoutForm({ cart, products, currentUser, onOrderPlaced }: CheckoutFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const placeOrder = useDemoStore((state) => state.placeOrder);

  const defaultAddressId =
    currentUser?.addresses.find((address) => address.isDefault)?.id ??
    currentUser?.addresses[0]?.id ??
    null;
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(defaultAddressId);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: buildInitialValues(currentUser),
  });

  const watchedMethod = useWatch({ control, name: "shippingMethod" });
  const shippingMethod: ShippingMethodId = watchedMethod === "express" ? "express" : "standard";
  const pricing = computePricing(cart.items, products, cart.discountCode, shippingMethod);
  const standardPricing = computePricing(cart.items, products, cart.discountCode, "standard");
  const expressPricing = computePricing(cart.items, products, cart.discountCode, "express");
  const shippingPrices: Record<ShippingMethodId, number> = {
    standard: standardPricing.shippingCents,
    express: expressPricing.shippingCents,
  };

  const handleSelectAddress = (address: SavedAddress) => {
    setSelectedAddressId(address.id);
    setValue("shipping", addressToShipping(address), { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = (values: CheckoutFormValues) => {
    setSubmitError(null);
    const note = values.customerNote?.trim();
    const result = placeOrder({
      customer: values.customer,
      shippingAddress: values.shipping,
      shippingMethod: values.shippingMethod,
      ...(note ? { customerNote: note } : {}),
    });

    if (result.ok) {
      toast({
        title: "Order placed",
        description: result.message,
        variant: "success",
      });
      onOrderPlaced(result.orderNumber);
      router.push(`/order-confirmation?order=${encodeURIComponent(result.orderNumber)}`);
      return;
    }

    const fieldErrors = result.fieldErrors ?? {};
    for (const path of KNOWN_ERROR_PATHS) {
      const message = fieldErrors[path];
      if (message) setError(path, { type: "server", message });
    }
    const general = [fieldErrors.items, fieldErrors.discount].filter(Boolean).join(" ");
    const message = general || result.message;
    setSubmitError(message);
    toast({ title: "Could not place order", description: message, variant: "error" });
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-4">
          <div className="flex items-start gap-3 rounded-[20px] border border-volt/15 bg-volt/[0.045] px-4 py-3.5 text-[13px] leading-relaxed text-slate-700">
            <Info size={17} className="mt-0.5 shrink-0 text-volt-deep" aria-hidden="true" />
            <p>
              <span className="font-semibold text-ink">Demo checkout.</span> No payment details are requested, no
              payment is taken and nothing ships. Placing an order saves it to this browser&apos;s
              local demo data.
            </p>
          </div>

          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            >
              <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <div>
                <p className="font-bold">We could not place your order</p>
                <p className="mt-0.5 text-[13px] leading-relaxed">{submitError}</p>
                <Link
                  href="/cart"
                  className="mt-2 inline-block rounded-sm text-[13px] font-bold underline underline-offset-2 hover:text-red-950"
                >
                  Return to cart to review items
                </Link>
              </div>
            </div>
          ) : null}

          <section aria-labelledby="contact-heading" className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)]">
            <StepHeader
              step={1}
              id="contact-heading"
              title="Contact"
              aside={
                currentUser ? (
                  <span className="text-xs text-slate-500">
                    Signed in as{" "}
                    <span className="font-semibold text-ink">{currentUser.email}</span>
                  </span>
                ) : (
                  <Link
                    href="/sign-in?redirect=%2Fcheckout"
                    className="rounded-full text-xs font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink"
                  >
                    Sign in for saved addresses
                  </Link>
                )
              }
            />
            <div className="p-5 sm:p-6">
              <p className="text-xs leading-relaxed text-slate-500">
                In a real store, order updates would be emailed here. In this demo, order details are
                only shown on the confirmation page and in this browser.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Full name"
                  htmlFor="customer-name"
                  error={errors.customer?.name?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    id="customer-name"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    aria-invalid={Boolean(errors.customer?.name)}
                    aria-describedby={errors.customer?.name ? "customer-name-error" : undefined}
                    {...register("customer.name")}
                  />
                </FormField>
                <FormField
                  label="Email address"
                  htmlFor="customer-email"
                  error={errors.customer?.email?.message}
                >
                  <Input
                    id="customer-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.customer?.email)}
                    aria-describedby={errors.customer?.email ? "customer-email-error" : undefined}
                    {...register("customer.email")}
                  />
                </FormField>
                <FormField
                  label="Phone number"
                  htmlFor="customer-phone"
                  error={errors.customer?.phone?.message}
                >
                  <Input
                    id="customer-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="(206) 555-0142"
                    aria-invalid={Boolean(errors.customer?.phone)}
                    aria-describedby={errors.customer?.phone ? "customer-phone-error" : undefined}
                    {...register("customer.phone")}
                  />
                </FormField>
              </div>
            </div>
          </section>

          <section aria-labelledby="delivery-heading" className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)]">
            <StepHeader step={2} id="delivery-heading" title="Delivery address" />
            <div className="p-5 sm:p-6">
              {currentUser && currentUser.addresses.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold text-slate-600">Saved addresses</p>
                  <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                    {currentUser.addresses.map((address) => {
                      const selected = selectedAddressId === address.id;
                      return (
                        <button
                          key={address.id}
                          type="button"
                          onClick={() => handleSelectAddress(address)}
                          aria-pressed={selected}
                          className={cn(
                            "cursor-pointer rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                            selected
                              ? "border-volt bg-volt/[0.045] ring-1 ring-inset ring-volt/30"
                              : "border-line bg-white hover:border-volt/40 hover:bg-mist/60",
                          )}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
                              {address.label}
                            </span>
                            {address.isDefault ? (
                              <Badge tone="info">Default</Badge>
                            ) : selected ? (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700">
                                <CircleCheck size={12} aria-hidden="true" />
                                Selected
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-2 block text-xs font-semibold leading-relaxed text-ink">
                            {address.fullName}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                            {address.street}, {address.city}, {address.state} {address.postalCode},{" "}
                            {address.country}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                    Choose a saved address to fill the fields below. Edits here apply to this order
                    only — they do not change your saved address.
                  </p>
                </div>
              ) : null}

              <div
                className={cn(
                  "grid gap-4 sm:grid-cols-2",
                  currentUser && currentUser.addresses.length > 0 && "mt-5 border-t border-slate-200 pt-5",
                )}
              >
                <FormField
                  label="Recipient full name"
                  htmlFor="shipping-full-name"
                  error={errors.shipping?.fullName?.message}
                >
                  <Input
                    id="shipping-full-name"
                    autoComplete="shipping name"
                    aria-invalid={Boolean(errors.shipping?.fullName)}
                    aria-describedby={
                      errors.shipping?.fullName ? "shipping-full-name-error" : undefined
                    }
                    {...register("shipping.fullName")}
                  />
                </FormField>
                <FormField
                  label="Recipient phone"
                  htmlFor="shipping-phone"
                  error={errors.shipping?.phone?.message}
                >
                  <Input
                    id="shipping-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="shipping tel"
                    aria-invalid={Boolean(errors.shipping?.phone)}
                    aria-describedby={errors.shipping?.phone ? "shipping-phone-error" : undefined}
                    {...register("shipping.phone")}
                  />
                </FormField>
                <FormField
                  label="Street address"
                  htmlFor="shipping-street"
                  error={errors.shipping?.street?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    id="shipping-street"
                    autoComplete="shipping address-line1"
                    placeholder="Street, number, suite or unit"
                    aria-invalid={Boolean(errors.shipping?.street)}
                    aria-describedby={
                      errors.shipping?.street ? "shipping-street-error" : undefined
                    }
                    {...register("shipping.street")}
                  />
                </FormField>
                <FormField
                  label="City"
                  htmlFor="shipping-city"
                  error={errors.shipping?.city?.message}
                >
                  <Input
                    id="shipping-city"
                    autoComplete="shipping address-level2"
                    aria-invalid={Boolean(errors.shipping?.city)}
                    aria-describedby={errors.shipping?.city ? "shipping-city-error" : undefined}
                    {...register("shipping.city")}
                  />
                </FormField>
                <FormField
                  label="State / region"
                  htmlFor="shipping-state"
                  error={errors.shipping?.state?.message}
                >
                  <Input
                    id="shipping-state"
                    autoComplete="shipping address-level1"
                    aria-invalid={Boolean(errors.shipping?.state)}
                    aria-describedby={errors.shipping?.state ? "shipping-state-error" : undefined}
                    {...register("shipping.state")}
                  />
                </FormField>
                <FormField
                  label="Postal code"
                  htmlFor="shipping-postal-code"
                  error={errors.shipping?.postalCode?.message}
                >
                  <Input
                    id="shipping-postal-code"
                    autoComplete="shipping postal-code"
                    aria-invalid={Boolean(errors.shipping?.postalCode)}
                    aria-describedby={
                      errors.shipping?.postalCode ? "shipping-postal-code-error" : undefined
                    }
                    {...register("shipping.postalCode")}
                  />
                </FormField>
                <FormField
                  label="Country / region"
                  htmlFor="shipping-country"
                  error={errors.shipping?.country?.message}
                >
                  <Select
                    id="shipping-country"
                    autoComplete="shipping country-name"
                    aria-invalid={Boolean(errors.shipping?.country)}
                    aria-describedby={
                      errors.shipping?.country ? "shipping-country-error" : undefined
                    }
                    {...register("shipping.country")}
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>
            </div>
          </section>

          <section aria-labelledby="shipping-method-heading" className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)]">
            <StepHeader step={3} id="shipping-method-heading" title="Shipping method" />
            <div className="p-5 sm:p-6">
              <div
                role="radiogroup"
                aria-labelledby="shipping-method-heading"
                className="grid gap-3 sm:grid-cols-2"
              >
                {SHIPPING_METHOD_IDS.map((method) => {
                  const option = SHIPPING_OPTIONS[method];
                  const selected = shippingMethod === method;
                  const priceCents = shippingPrices[method];
                  return (
                    <label
                      key={method}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
                        selected
                          ? "border-volt bg-volt/[0.045] ring-1 ring-inset ring-volt/30"
                          : "border-line bg-white hover:border-volt/40 hover:bg-mist/60",
                      )}
                    >
                      <input
                        type="radio"
                        value={method}
                        className="mt-0.5 size-4 shrink-0 accent-volt"
                        {...register("shippingMethod")}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink">{option.label}</span>
                          <span className="font-mono text-sm font-semibold text-ink">
                            {priceCents === 0 ? "Free" : formatCurrency(priceCents)}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                          {option.description} Delivery estimate: {option.estimate.toLowerCase()}.
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <Truck size={14} className="mt-px shrink-0 text-slate-500" aria-hidden="true" />
                <span>
                  Shipping estimates are illustrative. Standard shipping is free when discounted
                  merchandise is $250.00 or more, or when FREESHIP is applied.
                </span>
              </p>
            </div>
          </section>

          <section aria-labelledby="notes-heading" className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)]">
            <StepHeader step={4} id="notes-heading" title="Order notes" />
            <div className="p-5 sm:p-6">
              <FormField
                label="Delivery or order notes"
                htmlFor="customer-note"
                optional
                error={errors.customerNote?.message}
                hint="Up to 500 characters. Stored with this demo order in your browser."
              >
                <Textarea
                  id="customer-note"
                  rows={3}
                  maxLength={500}
                  placeholder="Site contact, gate code, PO number, preferred delivery window…"
                  aria-invalid={Boolean(errors.customerNote)}
                  aria-describedby={
                    errors.customerNote ? "customer-note-error" : "customer-note-hint"
                  }
                  {...register("customerNote")}
                />
              </FormField>
            </div>
          </section>

          <section
            aria-labelledby="payment-heading"
            className="overflow-hidden rounded-[24px] bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.35),transparent_50%)] p-5 text-white sm:p-6"
          >
            <div className="flex items-start gap-4">
              <span className="hidden size-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-aqua sm:flex">
                <CreditCard size={19} aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-aqua">
                  Final step / Demo only
                </p>
                <h2
                  id="payment-heading"
                  className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-white"
                >
                  Payment — demo only
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
                  There is no payment step. This portfolio demo never asks for card details, never
                  contacts a payment processor and never charges anything. Placing the order only
                  writes a record to this browser&apos;s local demo storage.
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-aqua">
                  <Lock size={13} aria-hidden="true" />
                  No card fields, no real transaction
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[112px]">
          <div className="relative overflow-hidden rounded-[28px] bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.45),transparent_48%)] p-5 text-white shadow-[0_30px_70px_-38px_rgba(14,34,56,0.75)] sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-white">
                Order summary
              </h2>
              <Link
                href="/cart"
                className="rounded-full text-xs font-semibold text-aqua underline decoration-aqua/50 underline-offset-4 transition hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-5 space-y-4 border-t border-white/10 pt-4">
              {pricing.lines.map((line) => (
                <li key={line.productId} className="flex items-start gap-3">
                  <div className="relative size-14 shrink-0">
                    <div className="relative size-14 overflow-hidden rounded-xl bg-white/5">
                      <Image
                        src={line.image}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-aqua font-mono text-[10px] font-semibold text-ink">
                      {line.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-snug text-white">{line.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Qty {line.quantity} · {formatCurrency(line.unitPriceCents)} each
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-xs font-bold text-white">
                    {formatCurrency(line.lineTotalCents)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Merchandise ({pluralize(pricing.itemCount, "item")})</dt>
                <dd className="font-semibold text-white">
                  {formatCurrency(pricing.merchandiseSubtotalCents)}
                </dd>
              </div>
              {pricing.discountCents > 0 ? (
                <div className="flex items-baseline justify-between gap-3 text-emerald-300">
                  <dt>Discount ({pricing.discountCode})</dt>
                  <dd className="font-semibold">−{formatCurrency(pricing.discountCents)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Shipping ({pricing.shippingLabel})</dt>
                <dd className="font-semibold text-white">
                  {pricing.shippingCents === 0 ? "Free" : formatCurrency(pricing.shippingCents)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Estimated tax (8.25%)</dt>
                <dd className="font-semibold text-white">{formatCurrency(pricing.taxCents)}</dd>
              </div>
            </dl>

            {pricing.discountNotAppliedReason ? (
              <p className="mt-3 flex items-start gap-2 rounded-2xl border border-volt/35 bg-volt/15 px-3.5 py-2.5 text-xs leading-relaxed text-blue-50">
                <CircleAlert size={14} className="mt-px shrink-0 text-aqua" aria-hidden="true" />
                <span>{pricing.discountNotAppliedReason}</span>
              </p>
            ) : null}

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-4">
              <span className="pb-1 font-display text-base font-semibold text-white">Total</span>
              <span className="type-condensed text-[2.6rem] leading-none text-white">
                {formatCurrency(pricing.totalCents)}
              </span>
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="mt-5 w-full">
              Place demo order · {formatCurrency(pricing.totalCents)}
            </Button>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              No payment details required. Demo order only.
            </p>

            <div className="mt-5 flex items-start gap-2.5 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-300">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-aqua" aria-hidden="true" />
              <span>
                Stock, prices, promo eligibility and totals are rechecked when you place the order.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
