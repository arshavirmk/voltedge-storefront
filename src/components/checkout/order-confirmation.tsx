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
      <div className="bg-navy-950 py-12 sm:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="h-3 w-40 animate-pulse bg-white/10" />
            <div className="mt-5 h-14 w-full max-w-xl animate-pulse bg-white/10" />
            <div className="mt-2 h-14 w-3/4 max-w-lg animate-pulse bg-white/10" />
            <div className="mt-5 h-5 w-full max-w-md animate-pulse bg-white/10" />
          </div>
          <div className="h-56 animate-pulse border border-white/10 bg-white/[0.04]" />
        </div>
      </div>
      <div className="section-pad bg-canvas">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="space-y-5">
            <div className="h-64 animate-pulse bg-slate-200" />
            <div className="h-56 animate-pulse bg-slate-100" />
          </div>
          <div className="h-96 animate-pulse bg-slate-200" />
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
      <section className="relative overflow-hidden bg-canvas py-16 sm:py-24">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative">
          <div className="relative mx-auto max-w-2xl border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
            <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
            <span className="flex size-14 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
              <PackageSearch size={26} aria-hidden="true" />
            </span>
            <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
              Order lookup / Not found
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
              We couldn’t find that order
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Orders in this demo live only in the browser where they were placed. Check the order
              number, or head back to the shop to place a new demo order.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="/shop">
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
        <div className="container-page relative py-10 sm:py-14 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-end lg:gap-12">
            <div>
              <p className="eyebrow text-amber-400">Order confirmed · demo</p>
              <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.45rem,5.4vw,4.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-white">
                Thanks, {firstName}. Your demo order is in.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300">
                This was a demo checkout: no payment was collected and nothing will ship. The order is
                saved in this browser so you can review it any time.
              </p>
            </div>

            <div className="border border-white/15 bg-white/[0.04] p-5 sm:p-6">
              <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                <span className="flex size-10 shrink-0 items-center justify-center border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                  <CircleCheck size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400">
                    Demo receipt
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold tracking-[-0.015em] text-white">
                    Order confirmed
                  </p>
                </div>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Order number</dt>
                  <dd className="font-mono text-xs font-bold tracking-wide text-amber-300">
                    {order.orderNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Placed</dt>
                  <dd className="text-right text-xs font-semibold text-slate-100">
                    {formatDateTime(order.placedAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Status</dt>
                  <dd>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page grid gap-9 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-12">
          <div className="min-w-0 space-y-5">
            <section
              aria-labelledby="order-items-heading"
              className="overflow-hidden border border-slate-300 bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-navy-950 px-4 py-3.5 sm:px-5">
                <h2
                  id="order-items-heading"
                  className="flex items-center gap-2.5 font-display text-[17px] font-extrabold uppercase tracking-[-0.01em] text-navy-950"
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center bg-navy-950 font-mono text-[11px] font-bold text-amber-400"
                    aria-hidden="true"
                  >
                    1
                  </span>
                  Items in this order
                </h2>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  {pluralize(order.itemCount, "item")}
                </span>
              </div>
              <ul className="divide-y divide-slate-200">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-4 px-4 py-4 sm:gap-5 sm:px-5">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden border border-slate-300 bg-slate-100 transition hover:border-navy-950 sm:w-20"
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
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        SKU {item.sku} · Qty {item.quantity} × {formatCurrency(item.unitPriceCents)}
                      </p>
                    </div>
                    <p className="shrink-0 self-center font-mono text-sm font-bold text-navy-950">
                      {formatCurrency(item.lineTotalCents)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="status-heading"
              className="border border-slate-300 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="status-heading"
                  className="flex items-center gap-2.5 font-display text-[17px] font-extrabold uppercase tracking-[-0.01em] text-navy-950"
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center bg-navy-950 font-mono text-[11px] font-bold text-amber-400"
                    aria-hidden="true"
                  >
                    2
                  </span>
                  Order status
                </h2>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{meta.description}</p>

              <ol className="mt-5 border-t border-slate-200 pt-5">
                {order.statusHistory.map((event, index) => {
                  const isLast = index === order.statusHistory.length - 1;
                  const eventMeta = ORDER_STATUS_META[event.status];
                  return (
                    <li
                      key={`${event.status}-${event.at}-${index}`}
                      className="relative flex gap-3.5 pb-5 last:pb-0"
                    >
                      {!isLast ? (
                        <span
                          className="absolute left-[5px] top-4 h-[calc(100%-12px)] w-px bg-slate-300"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative mt-1 size-3 shrink-0 border-2",
                          isLast
                            ? "border-navy-950 bg-amber-500"
                            : "border-slate-400 bg-white",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <p className="text-sm font-bold text-navy-950">{eventMeta.label}</p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {formatDateTime(event.at)}
                          </p>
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
                className="border border-slate-300 border-t-2 border-t-navy-950 bg-white p-4 sm:p-5"
              >
                <h2
                  id="delivery-details-heading"
                  className="flex items-center gap-2 font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
                >
                  <MapPin size={16} className="text-amber-700" aria-hidden="true" />
                  Shipping address
                </h2>
                <address className="mt-3 text-sm not-italic leading-relaxed text-slate-600">
                  <span className="block font-bold text-navy-950">
                    {order.shippingAddress.fullName}
                  </span>
                  <span className="block">{order.shippingAddress.street}</span>
                  <span className="block">
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </span>
                  <span className="block">{order.shippingAddress.country}</span>
                  <span className="mt-2 block border-t border-slate-200 pt-2 text-xs text-slate-500">
                    Phone: {order.shippingAddress.phone}
                  </span>
                </address>
              </section>

              <section
                aria-labelledby="contact-details-heading"
                className="border border-slate-300 border-t-2 border-t-navy-950 bg-white p-4 sm:p-5"
              >
                <h2
                  id="contact-details-heading"
                  className="flex items-center gap-2 font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
                >
                  <Mail size={16} className="text-amber-700" aria-hidden="true" />
                  Contact
                </h2>
                <div className="mt-3 text-sm leading-relaxed text-slate-600">
                  <p className="font-bold text-navy-950">{order.customer.name}</p>
                  <p className="break-words">{order.customer.email}</p>
                  <p className="mt-0.5 text-xs text-slate-500">Phone: {order.customer.phone}</p>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                    <Truck size={15} className="text-amber-700" aria-hidden="true" />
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
                className="border border-slate-300 border-l-[3px] border-l-amber-500 bg-white p-4 sm:p-5"
              >
                <h2
                  id="order-note-heading"
                  className="font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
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
            <div className="relative border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white shadow-[8px_8px_0_0_#d5d0c2] sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-white">
                  Order summary
                </h2>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  {order.orderNumber}
                </span>
              </div>

              <dl className="mt-5 space-y-3 border-t border-white/15 pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">
                    Merchandise ({pluralize(order.itemCount, "item")})
                  </dt>
                  <dd className="font-semibold text-white">
                    {formatCurrency(order.merchandiseSubtotalCents)}
                  </dd>
                </div>
                {order.discountCents > 0 ? (
                  <div className="flex items-baseline justify-between gap-3 text-emerald-300">
                    <dt>Discount ({order.discountCode})</dt>
                    <dd className="font-semibold">−{formatCurrency(order.discountCents)}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Shipping ({order.shippingLabel})</dt>
                  <dd className="font-semibold text-white">
                    {order.shippingCents === 0 ? "Free" : formatCurrency(order.shippingCents)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Sales tax (8.25%)</dt>
                  <dd className="font-semibold text-white">{formatCurrency(order.taxCents)}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
                <span className="pb-1 font-display text-base font-bold text-white">Total</span>
                <span className="type-condensed text-[2.6rem] leading-none text-white">
                  {formatCurrency(order.totalCents)}
                </span>
              </div>

              <div className="mt-5 flex items-start gap-2.5 border border-white/15 bg-white/[0.04] px-3.5 py-3 text-xs leading-relaxed text-slate-300">
                <CreditCard size={15} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-white">Demo payment:</strong> no payment method was
                  collected and no charge was made.
                </span>
              </div>

              <div className="mt-3 flex items-start gap-2.5 border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-xs leading-relaxed text-amber-100">
                <CircleAlert size={15} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
                <span>
                  This is a simulated order. In a real store you would receive an email receipt and
                  tracking updates.
                </span>
              </div>

              <div className="mt-5 space-y-2">
                <ButtonLink href="/shop" size="lg" className="w-full rounded-[3px]">
                  Continue shopping
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                {canViewInAccount ? (
                  <ButtonLink
                    href={`/account/orders/${order.orderNumber}`}
                    variant="outline-light"
                    className="w-full rounded-[3px]"
                  >
                    View this order in your account
                  </ButtonLink>
                ) : (
                  <ButtonLink
                    href="/sign-in?redirect=%2Faccount%2Forders"
                    variant="outline-light"
                    className="w-full rounded-[3px]"
                  >
                    Sign in to track demo orders
                  </ButtonLink>
                )}
              </div>

              <p className="mt-5 flex items-start gap-2 border-t border-white/15 pt-4 text-[11px] leading-relaxed text-slate-400">
                <ShieldCheck size={14} className="mt-px shrink-0 text-amber-400" aria-hidden="true" />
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
