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
import { formatCurrency, formatDateTime, pluralize } from "@/lib/format";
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
      <div className="relative border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
        <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
        <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
          Order register / Not found
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
          Order not found in your account
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
          We couldn&apos;t find order <span className="font-mono font-semibold">{orderNumber}</span>{" "}
          for <span className="font-semibold">{user.email}</span> in this browser. Check the order
          number or head back to your order history.
        </p>
        <ButtonLink href="/account/orders" className="mt-5">
          Back to order history
        </ButtonLink>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const shippingOption = SHIPPING_OPTIONS[order.shippingMethod];

  return <OrderDetailBody order={order} meta={meta} shippingOption={shippingOption} />;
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
        className="inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-navy-800 underline decoration-slate-300 underline-offset-4 hover:decoration-amber-600"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to order history
      </Link>

      <div className="mt-4 border border-slate-300 border-t-2 border-t-navy-950 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
              Order details
            </p>
            <h2 className="type-condensed mt-2 text-4xl uppercase leading-none text-navy-950">
              {order.orderNumber}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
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
          <p className="mt-4 flex items-start gap-2 border-l-[3px] border-l-amber-500 bg-canvas px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <Info size={14} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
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
            className="overflow-hidden border border-slate-300 bg-white"
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-navy-950 px-4 py-3.5">
              <h3
                id="account-order-items-heading"
                className="font-display text-[16px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
              >
                Items
              </h3>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                {pluralize(order.itemCount, "item")}
              </span>
            </div>
            <ul className="divide-y divide-slate-200">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 px-4 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden border border-slate-300 bg-slate-100 transition hover:border-navy-950"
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
            aria-labelledby="account-order-status-heading"
            className="border border-slate-300 bg-white p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3
                id="account-order-status-heading"
                className="font-display text-[16px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
              >
                Status timeline
              </h3>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.description}</p>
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
                        isLast ? "border-navy-950 bg-amber-500" : "border-slate-400 bg-white",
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

          {order.customerNote ? (
            <section
              aria-labelledby="account-order-note-heading"
              className="border border-slate-300 border-l-[3px] border-l-amber-500 bg-white p-4 sm:p-5"
            >
              <h3
                id="account-order-note-heading"
                className="font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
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
            className="border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white shadow-[8px_8px_0_0_#d5d0c2]"
          >
            <h3
              id="account-order-summary-heading"
              className="font-display text-lg font-extrabold tracking-[-0.02em] text-white"
            >
              Payment summary
            </h3>
            <dl className="mt-4 space-y-2.5 border-t border-white/15 pt-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Merchandise</dt>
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
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
              <span className="pb-1 font-display text-sm font-bold text-white">Total</span>
              <span className="type-condensed text-[2.4rem] leading-none text-white">
                {formatCurrency(order.totalCents)}
              </span>
            </div>
            <p className="mt-4 flex items-start gap-2 border border-white/15 bg-white/[0.04] px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
              <CreditCard size={14} className="mt-px shrink-0 text-slate-400" aria-hidden="true" />
              <span>Demo checkout — no payment method was collected and no charge was made.</span>
            </p>
          </section>

          <section
            aria-labelledby="account-order-delivery-heading"
            className="border border-slate-300 bg-white p-4 sm:p-5"
          >
            <h3
              id="account-order-delivery-heading"
              className="font-display text-[16px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
            >
              Delivery
            </h3>

            <div className="mt-4 border-t border-slate-200 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <MapPin size={14} className="text-amber-700" aria-hidden="true" />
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

            <div className="mt-4 border-t border-slate-200 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Truck size={14} className="text-amber-700" aria-hidden="true" />
                {order.shippingLabel}
              </p>
              <p className="mt-1.5 pl-[22px] text-xs leading-relaxed text-slate-600">
                {shippingOption.description} Estimate: {shippingOption.estimate.toLowerCase()}.
              </p>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Mail size={14} className="text-amber-700" aria-hidden="true" />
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
