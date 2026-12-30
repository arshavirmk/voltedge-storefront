"use client";

import {
  ArrowLeft,
  CreditCard,
  Info,
  Mail,
  MapPin,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AccountLayout } from "@/components/account/account-layout";
import {
  AccountLoadingSkeleton,
  AccountRequired,
} from "@/components/account/account-required";
import { useCurrentUser } from "@/components/account/use-current-user";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import {
  formatCurrency,
  formatDateTime,
  pluralize,
} from "@/lib/format";
import { ORDER_STATUS_META, getAccountOrders } from "@/lib/orders";
import { SHIPPING_OPTIONS } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import type { DemoUser, Order } from "@/types";

export function AccountOrderDetail({ orderNumber }: { orderNumber: string }) {
  const { hydrated, user } = useCurrentUser();

  if (!hydrated) return <AccountLoadingSkeleton />;
  if (!user) {
    return (
      <AccountRequired
        redirect={`/account/orders/${encodeURIComponent(orderNumber)}`}
        title="Sign in to view this order"
        description="This order detail page belongs to a local demo account. Sign in or create a local account to see it."
      />
    );
  }

  return (
    <AccountLayout active="orders">
      <OrderDetailContent user={user} orderNumber={orderNumber} />
    </AccountLayout>
  );
}

function OrderDetailContent({ user, orderNumber }: { user: DemoUser; orderNumber: string }) {
  const orders = useDemoStore((state) => state.orders);
  const accountOrders = getAccountOrders(orders, user);
  const normalized = orderNumber.trim().toLowerCase();
  const order = accountOrders.find(
    (entry) => entry.orderNumber.toLowerCase() === normalized || entry.id.toLowerCase() === normalized,
  );

  if (!order) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-navy-950">
          Order not found in your account
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          We couldn&apos;t find order <span className="font-mono font-semibold">{orderNumber}</span>{" "}
          for <span className="font-semibold">{user.email}</span> in this browser. Check the order
          number or head back to your order history.
        </p>
        <ButtonLink href="/account/orders" variant="secondary" className="mt-5">
          Back to order history
        </ButtonLink>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const shippingOption = SHIPPING_OPTIONS[order.shippingMethod];

  return (
    <OrderDetailBody order={order} meta={meta} shippingOption={shippingOption} />
  );
}

function OrderDetailBody({
  order,
  meta,
  shippingOption,
}: {
  order: Order;
  meta: (typeof ORDER_STATUS_META)[keyof typeof ORDER_STATUS_META];
  shippingOption: (typeof SHIPPING_OPTIONS)[keyof typeof SHIPPING_OPTIONS];
}) {
  return (
    <div>
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-navy-800 underline decoration-slate-300 underline-offset-4 hover:decoration-navy-800"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to order history
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-amber-600">Order details</p>
            <h2 className="mt-2 font-mono text-2xl font-extrabold tracking-tight text-navy-950">
              {order.orderNumber}
            </h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Placed {formatDateTime(order.placedAt)} · {pluralize(order.itemCount, "item")} ·{" "}
              {formatCurrency(order.totalCents)}
            </p>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {order.isSample ? (
              <Badge tone="neutral">Seeded sample order</Badge>
            ) : (
              <Badge tone="success">Placed in this browser</Badge>
            )}
          </div>
        </div>
        {order.isSample ? (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <Info size={14} className="mt-px shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              This is one of the seeded sample orders included with the demo. Its status can be
              changed from the admin demo.
            </span>
          </p>
        ) : null}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="space-y-5">
          <section
            aria-labelledby="account-order-items-heading"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <h3
                id="account-order-items-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Items
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                {pluralize(order.itemCount, "item")}
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-4 px-5 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                    aria-label={`View ${item.name}`}
                  >
                    <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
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
            aria-labelledby="account-order-status-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3
                id="account-order-status-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Status timeline
              </h3>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.description}</p>
            <ol className="mt-5">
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
                        isLast ? "border-navy-900 bg-amber-400" : "border-slate-300 bg-white",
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

          {order.customerNote ? (
            <section
              aria-labelledby="account-order-note-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h3
                id="account-order-note-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Order note
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {order.customerNote}
              </p>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section
            aria-labelledby="account-order-summary-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
          >
            <h3
              id="account-order-summary-heading"
              className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
            >
              Payment summary
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-600">Merchandise</dt>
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
            <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3.5">
              <span className="font-display text-sm font-bold text-navy-950">Total</span>
              <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-navy-950">
                {formatCurrency(order.totalCents)}
              </span>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] leading-relaxed text-slate-600">
              <CreditCard size={14} className="mt-px shrink-0 text-slate-400" aria-hidden="true" />
              <span>Demo checkout — no payment method was collected and no charge was made.</span>
            </p>
          </section>

          <section
            aria-labelledby="account-order-delivery-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3
              id="account-order-delivery-heading"
              className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
            >
              Delivery
            </h3>

            <div className="mt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <MapPin size={14} className="text-amber-600" aria-hidden="true" />
                Shipping address
              </p>
              <address className="mt-2 pl-[22px] text-[13px] not-italic leading-relaxed text-slate-600">
                <span className="block font-semibold text-navy-950">
                  {order.shippingAddress.fullName}
                </span>
                <span className="block">{order.shippingAddress.street}</span>
                <span className="block">
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.postalCode}
                </span>
                <span className="block">{order.shippingAddress.country}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  Phone: {order.shippingAddress.phone}
                </span>
              </address>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Truck size={14} className="text-amber-600" aria-hidden="true" />
                {order.shippingLabel}
              </p>
              <p className="mt-1.5 pl-[22px] text-xs leading-relaxed text-slate-600">
                {shippingOption.description} Estimate: {shippingOption.estimate.toLowerCase()}.
              </p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Mail size={14} className="text-amber-600" aria-hidden="true" />
                Contact
              </p>
              <div className="mt-1.5 pl-[22px] text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-navy-950">{order.customer.name}</p>
                <p className="break-words">{order.customer.email}</p>
                <p>Phone: {order.customer.phone}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
