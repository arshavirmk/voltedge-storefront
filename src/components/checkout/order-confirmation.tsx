"use client";

import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  CreditCard,
  Mail,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { normalizeEmail } from "@/lib/account";
import { formatCurrency, formatDateTime, pluralize } from "@/lib/format";
import { ORDER_STATUS_META, getOrderByNumber } from "@/lib/orders";
import { SHIPPING_OPTIONS } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

export function OrderConfirmationSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="bg-navy-950 py-16">
        <div className="container-page">
          <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-white/10" />
          <div className="mx-auto mt-5 h-9 w-80 max-w-full animate-pulse rounded bg-white/10" />
          <div className="mx-auto mt-3 h-5 w-96 max-w-full animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="section-pad bg-canvas">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-5">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          </div>
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function OrderConfirmation() {
  const searchParams = useSearchParams();
  const hydrated = useStoreHydrated();
  const orders = useDemoStore((state) => state.orders);
  const lastOrderId = useDemoStore((state) => state.lastOrderId);
  const currentUser = useDemoStore((state) =>
    state.sessionUserId ? (state.users.find((user) => user.id === state.sessionUserId) ?? null) : null,
  );

  if (!hydrated) return <OrderConfirmationSkeleton />;

  const requested = searchParams.get("order")?.trim() || null;
  const orderNumber = requested ?? lastOrderId;
  const order = orderNumber ? getOrderByNumber(orders, orderNumber) : undefined;

  if (!order) {
    return (
      <section className="bg-canvas py-20 sm:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
              <PackageSearch size={26} aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
              We couldn’t find that order
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Orders in this demo live only in the browser where they were placed. Check the order
              number, or head back to the shop to place a new demo order.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/shop" variant="secondary">
                Browse the shop
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/cart" variant="outline">
                View cart
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const firstName = order.customer.name.split(" ")[0] || "there";
  const shippingOption = SHIPPING_OPTIONS[order.shippingMethod];
  const canViewInAccount = Boolean(
    currentUser &&
      (order.userId === currentUser.id ||
        normalizeEmail(order.customer.email) === normalizeEmail(currentUser.email)),
  );

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative py-14 text-center sm:py-16">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
            <CircleCheck size={32} aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 justify-center text-amber-400">Order confirmed · demo</p>
          <h1 className="mx-auto mt-3 max-w-2xl font-display text-[2.1rem] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[2.75rem]">
            Thanks, {firstName}. Your demo order is in.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-slate-300">
            This was a demo checkout: no payment was collected and nothing will ship. The order is
            saved in this browser so you can review it any time.
          </p>
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200">
            <span className="font-mono tracking-wide text-white">{order.orderNumber}</span>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span>Placed {formatDateTime(order.placedAt)}</span>
            <Badge tone={meta.tone}>{meta.label}</Badge>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="space-y-5">
            <section
              aria-labelledby="order-items-heading"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:px-6">
                <h2
                  id="order-items-heading"
                  className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950"
                >
                  Items in this order
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {pluralize(order.itemCount, "item")}
                </span>
              </div>
              <ul className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex gap-4 px-5 py-4 sm:px-6">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:w-20"
                      aria-label={`View ${item.name}`}
                    >
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <p className="text-sm font-bold leading-snug text-navy-950">
                        <Link
                          href={`/product/${item.slug}`}
                          className="rounded-sm underline-offset-4 hover:underline"
                        >
                          {item.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        SKU {item.sku} · Qty {item.quantity} × {formatCurrency(item.unitPriceCents)}
                      </p>
                    </div>
                    <p className="shrink-0 self-center text-sm font-extrabold text-navy-950">
                      {formatCurrency(item.lineTotalCents)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="status-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="status-heading"
                  className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950"
                >
                  Order status
                </h2>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.description}</p>

              <ol className="mt-5 space-y-0">
                {order.statusHistory.map((event, index) => {
                  const isLast = index === order.statusHistory.length - 1;
                  const eventMeta = ORDER_STATUS_META[event.status];
                  return (
                    <li key={`${event.status}-${event.at}-${index}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                      {!isLast ? (
                        <span
                          className="absolute left-[7px] top-5 h-[calc(100%-12px)] w-px bg-slate-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative mt-1 size-3.5 shrink-0 rounded-full border-2",
                          isLast
                            ? "border-navy-900 bg-amber-400"
                            : "border-slate-300 bg-white",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <p className="text-sm font-bold text-navy-950">{eventMeta.label}</p>
                          <p className="text-[11px] text-slate-500">{formatDateTime(event.at)}</p>
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                          {event.note ?? eventMeta.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <div className="grid gap-5 sm:grid-cols-2">
              <section
                aria-labelledby="delivery-details-heading"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <h2
                  id="delivery-details-heading"
                  className="flex items-center gap-2 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
                >
                  <MapPin size={17} className="text-amber-600" aria-hidden="true" />
                  Shipping address
                </h2>
                <address className="mt-3 text-sm not-italic leading-relaxed text-slate-600">
                  <span className="block font-bold text-navy-950">{order.shippingAddress.fullName}</span>
                  <span className="block">{order.shippingAddress.street}</span>
                  <span className="block">
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </span>
                  <span className="block">{order.shippingAddress.country}</span>
                  <span className="mt-1.5 block text-xs text-slate-500">
                    Phone: {order.shippingAddress.phone}
                  </span>
                </address>
              </section>

              <section
                aria-labelledby="contact-details-heading"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <h2
                  id="contact-details-heading"
                  className="flex items-center gap-2 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
                >
                  <Mail size={17} className="text-amber-600" aria-hidden="true" />
                  Contact
                </h2>
                <div className="mt-3 text-sm leading-relaxed text-slate-600">
                  <p className="font-bold text-navy-950">{order.customer.name}</p>
                  <p className="break-words">{order.customer.email}</p>
                  <p className="text-xs text-slate-500">Phone: {order.customer.phone}</p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                    <Truck size={15} className="text-amber-600" aria-hidden="true" />
                    {order.shippingLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {shippingOption.description} Delivery estimate:{" "}
                    {shippingOption.estimate.toLowerCase()}.
                  </p>
                </div>
              </section>
            </div>

            {order.customerNote ? (
              <section
                aria-labelledby="order-note-heading"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <h2
                  id="order-note-heading"
                  className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
                >
                  Order note
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {order.customerNote}
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-[122px]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
                Order summary
              </h2>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Merchandise ({pluralize(order.itemCount, "item")})</dt>
                  <dd className="font-semibold text-navy-950">
                    {formatCurrency(order.merchandiseSubtotalCents)}
                  </dd>
                </div>
                {order.discountCents > 0 ? (
                  <div className="flex items-baseline justify-between gap-3 text-emerald-700">
                    <dt>Discount ({order.discountCode})</dt>
                    <dd className="font-semibold">−{formatCurrency(order.discountCents)}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Shipping ({order.shippingLabel})</dt>
                  <dd className="font-semibold text-navy-950">
                    {order.shippingCents === 0 ? "Free" : formatCurrency(order.shippingCents)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-600">Sales tax (8.25%)</dt>
                  <dd className="font-semibold text-navy-950">{formatCurrency(order.taxCents)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-4">
                <span className="font-display text-base font-bold text-navy-950">Total</span>
                <span className="font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                  {formatCurrency(order.totalCents)}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
                <CreditCard size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-navy-950">Demo payment:</strong> no payment method
                  was collected and no charge was made.
                </span>
              </div>

              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
                <CircleAlert size={15} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  This is a simulated order. In a real store you would receive an email receipt and
                  tracking updates.
                </span>
              </div>

              <div className="mt-5 space-y-2">
                <ButtonLink href="/shop" variant="secondary" size="lg" className="w-full">
                  Continue shopping
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                {canViewInAccount ? (
                  <ButtonLink
                    href={`/account/orders/${order.orderNumber}`}
                    variant="outline"
                    className="w-full"
                  >
                    View this order in your account
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/sign-in?redirect=%2Faccount%2Forders" variant="outline" className="w-full">
                    Sign in to track demo orders
                  </ButtonLink>
                )}
              </div>

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <ShieldCheck size={14} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                <span>
                  Saved only in this browser&apos;s local demo data. Resetting the demo removes this
                  order.
                </span>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
