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
      <div className="bg-ink py-12 sm:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="h-3 w-40 animate-pulse rounded-full bg-white/10" />
            <div className="mt-5 h-14 w-full max-w-xl animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-2 h-14 w-3/4 max-w-lg animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-5 h-5 w-full max-w-md animate-pulse rounded-full bg-white/10" />
          </div>
          <div className="h-56 animate-pulse rounded-[24px] border border-white/10 bg-white/[0.04]" />
        </div>
      </div>
      <div className="section-pad bg-canvas">
        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="space-y-5">
            <div className="h-64 animate-pulse rounded-[24px] bg-slate-200" />
            <div className="h-56 animate-pulse rounded-[24px] bg-slate-100" />
          </div>
          <div className="h-96 animate-pulse rounded-[28px] bg-slate-200" />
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
          <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
            <span className="flex size-14 items-center justify-center rounded-[20px] bg-mist text-volt-deep">
              <PackageSearch size={26} aria-hidden="true" />
            </span>
            <p className="eyebrow mt-6 text-volt-deep">Order lookup / Not found</p>
            <h1 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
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
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-0 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.5),transparent_66%)]"
          aria-hidden="true"
        />
        <div className="container-page relative py-10 sm:py-14 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-end lg:gap-12">
            <div>
              <p className="eyebrow text-aqua">Order confirmed · demo</p>
              <h1 className="type-condensed mt-4 max-w-3xl text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.95] tracking-[-0.04em] text-white">
                Thanks, {firstName}. Your demo order is in.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300">
                This was a demo checkout: no payment was collected and nothing will ship. The order is
                saved in this browser so you can review it any time.
              </p>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.055] p-5 backdrop-blur-sm sm:p-6">
              <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                  <CircleCheck size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-aqua">
                    Demo receipt
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold tracking-[-0.015em] text-white">
                    Order confirmed
                  </p>
                </div>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Order number</dt>
                  <dd className="font-mono text-xs font-semibold tracking-wide text-aqua">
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
              className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-4 sm:px-6">
                <h2
                  id="order-items-heading"
                  className="flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.015em] text-ink"
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-volt font-mono text-[11px] font-semibold text-white"
                    aria-hidden="true"
                  >
                    1
                  </span>
                  Items in this order
                </h2>
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {pluralize(order.itemCount, "item")}
                </span>
              </div>
              <ul className="divide-y divide-line">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-4 px-5 py-4 sm:gap-5 sm:px-6">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl bg-mist transition hover:opacity-90 sm:w-20"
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
                      <p className="text-sm font-semibold leading-snug text-ink">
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
                    <p className="shrink-0 self-center font-mono text-sm font-semibold text-ink">
                      {formatCurrency(item.lineTotalCents)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="status-heading"
              className="rounded-[24px] border border-line bg-white p-5 shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="status-heading"
                  className="flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.015em] text-ink"
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-volt font-mono text-[11px] font-semibold text-white"
                    aria-hidden="true"
                  >
                    2
                  </span>
                  Order status
                </h2>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{meta.description}</p>

              <ol className="mt-5 border-t border-line pt-5">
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
                          className="absolute left-[5px] top-4 h-[calc(100%-12px)] w-px bg-line"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative mt-1 size-3 shrink-0 rounded-full border-2",
                          isLast
                            ? "border-volt bg-volt"
                            : "border-slate-300 bg-white",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <p className="text-sm font-semibold text-ink">{eventMeta.label}</p>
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
                className="rounded-[24px] border border-line bg-white p-5 shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)] sm:p-6"
              >
                <h2
                  id="delivery-details-heading"
                  className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-volt/10 text-volt-deep">
                    <MapPin size={16} aria-hidden="true" />
                  </span>
                  Shipping address
                </h2>
                <address className="mt-3.5 text-sm not-italic leading-relaxed text-slate-600">
                  <span className="block font-semibold text-ink">
                    {order.shippingAddress.fullName}
                  </span>
                  <span className="block">{order.shippingAddress.street}</span>
                  <span className="block">
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </span>
                  <span className="block">{order.shippingAddress.country}</span>
                  <span className="mt-2 block border-t border-line pt-2 text-xs text-slate-500">
                    Phone: {order.shippingAddress.phone}
                  </span>
                </address>
              </section>

              <section
                aria-labelledby="contact-details-heading"
                className="rounded-[24px] border border-line bg-white p-5 shadow-[0_20px_50px_-45px_rgba(14,34,56,0.4)] sm:p-6"
              >
                <h2
                  id="contact-details-heading"
                  className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-volt/10 text-volt-deep">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  Contact
                </h2>
                <div className="mt-3.5 text-sm leading-relaxed text-slate-600">
                  <p className="font-semibold text-ink">{order.customer.name}</p>
                  <p className="break-words">{order.customer.email}</p>
                  <p className="mt-0.5 text-xs text-slate-500">Phone: {order.customer.phone}</p>
                </div>
                <div className="mt-4 border-t border-line pt-3.5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <Truck size={15} className="text-volt-deep" aria-hidden="true" />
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
                className="rounded-[24px] border border-line border-l-4 border-l-volt bg-white p-5 sm:p-6"
              >
                <h2
                  id="order-note-heading"
                  className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink"
                >
                  Order note
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {order.customerNote}
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-[112px]">
            <div className="relative overflow-hidden rounded-[28px] bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.45),transparent_48%)] p-5 text-white shadow-[0_30px_70px_-38px_rgba(14,34,56,0.75)] sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-white">
                  Order summary
                </h2>
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  {order.orderNumber}
                </span>
              </div>

              <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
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

              <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-4">
                <span className="pb-1 font-display text-base font-semibold text-white">Total</span>
                <span className="type-condensed text-[2.6rem] leading-none text-white">
                  {formatCurrency(order.totalCents)}
                </span>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs leading-relaxed text-slate-300">
                <CreditCard size={15} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-white">Demo payment:</strong> no payment method was
                  collected and no charge was made.
                </span>
              </div>

              <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-volt/35 bg-volt/15 px-4 py-3 text-xs leading-relaxed text-blue-50">
                <CircleAlert size={15} className="mt-0.5 shrink-0 text-aqua" aria-hidden="true" />
                <span>
                  This is a simulated order. In a real store you would receive an email receipt and
                  tracking updates.
                </span>
              </div>

              <div className="mt-5 space-y-2">
                <ButtonLink href="/shop" size="lg" className="w-full">
                  Continue shopping
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                {canViewInAccount ? (
                  <ButtonLink
                    href={`/account/orders/${order.orderNumber}`}
                    variant="outline-light"
                    className="w-full"
                  >
                    View this order in your account
                  </ButtonLink>
                ) : (
                  <ButtonLink
                    href="/sign-in?redirect=%2Faccount%2Forders"
                    variant="outline-light"
                    className="w-full"
                  >
                    Sign in to track demo orders
                  </ButtonLink>
                )}
              </div>

              <p className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-slate-400">
                <ShieldCheck size={14} className="mt-px shrink-0 text-aqua" aria-hidden="true" />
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
