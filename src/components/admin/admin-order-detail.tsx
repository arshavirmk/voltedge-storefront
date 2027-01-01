"use client";

import {
  ArrowLeft,
  Check,
  CreditCard,
  Info,
  Mail,
  MapPin,
  PackageSearch,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { useToast } from "@/components/providers/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatCurrency, formatDateTime, pluralize } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/orders";
import { SHIPPING_OPTIONS } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";
import { useDemoStore } from "@/store/use-demo-store";

export function AdminOrderDetail({ orderNumber }: { orderNumber: string }) {
  return (
    <AdminShell active="orders">
      <AdminOrderDetailContent orderNumber={orderNumber} />
    </AdminShell>
  );
}

function AdminOrderDetailContent({ orderNumber }: { orderNumber: string }) {
  const orders = useDemoStore((state) => state.orders);
  const updateOrderStatus = useDemoStore((state) => state.updateOrderStatus);
  const { toast } = useToast();

  const key = orderNumber.trim().toLowerCase();
  const order = orders.find(
    (entry) =>
      entry.orderNumber.toLowerCase() === key || entry.id.toLowerCase() === key,
  );

  if (!order) {
    return (
      <div className="relative mx-auto max-w-xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
          <PackageSearch size={25} aria-hidden="true" />
        </span>
        <p className="eyebrow relative mt-6 text-volt-deep">Order register / Missing</p>
        <h2 className="type-condensed relative mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink">
          Order not found
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
          We couldn&apos;t find order{" "}
          <span className="font-mono font-semibold">{orderNumber}</span> in this browser&rsquo;s local
          demo orders. It may have been mistyped, or the demo data may have been reset.
        </p>
        <ButtonLink href="/admin/orders" className="relative mt-6">
          Back to orders
        </ButtonLink>
      </div>
    );
  }

  const handleStatusChange = (status: OrderStatus) => {
    const result = updateOrderStatus(order.orderNumber, status);
    if (result.ok) {
      toast({
        title: "Order status updated",
        description: result.message,
        variant: "success",
      });
      return;
    }
    toast({
      title: "Could not update status",
      description: result.message,
      variant: "error",
    });
  };

  const meta = ORDER_STATUS_META[order.status];
  const shippingOption = SHIPPING_OPTIONS[order.shippingMethod];

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-volt-deep underline decoration-volt/50 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to orders
      </Link>

      <div className="mt-4 overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.38)]">
        <div className="relative border-b border-line bg-mist/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-volt-deep">Order management / Local register</p>
              <h2 className="type-condensed mt-2 text-4xl leading-none tracking-[-0.035em] text-ink">
                {order.orderNumber}
              </h2>
              <p className="mt-2.5 text-xs text-slate-500">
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
            <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
              <Info size={14} className="mt-px shrink-0 text-volt-deep" aria-hidden="true" />
              <span>
                This is one of the seeded sample orders included with the demo. Status changes here
                update the local copy in this browser only.
              </span>
            </p>
          ) : null}
        </div>
      </div>

      <section
        aria-labelledby="admin-order-status-heading"
        className="mt-5 overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
              Fulfilment / Workflow
            </p>
            <h3
              id="admin-order-status-heading"
              className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink"
            >
              Update order status
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Pick a new status for this order. The customer-facing order timeline updates
              immediately in this browser.
            </p>
          </div>
          <Badge tone={meta.tone}>{meta.label}</Badge>
        </div>

        <div className="p-5 sm:p-6">
          <p className="rounded-2xl border border-line bg-mist/60 px-4 py-3 text-[13px] leading-relaxed text-slate-600">
            <span className="font-semibold text-ink">Current status: {meta.label}.</span>{" "}
            {meta.description}
          </p>

          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Set order status"
          >
            {ORDER_STATUSES.map((status) => {
              const isCurrent = status === order.status;
              const statusMeta = ORDER_STATUS_META[status];
              return (
                <Button
                  key={status}
                  type="button"
                  size="sm"
                  variant={isCurrent ? "outline" : "secondary"}
                  disabled={isCurrent}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => handleStatusChange(status)}
                  className={cn(
                    isCurrent &&
                      "border-volt bg-volt/5 text-ink disabled:opacity-100",
                  )}
                >
                  {isCurrent ? <Check size={14} aria-hidden="true" /> : null}
                  {statusMeta.label}
                  {isCurrent ? <span className="sr-only"> (current status)</span> : null}
                </Button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-line bg-mist/50 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:flex-row sm:items-start">
            <Info size={14} className="mt-px hidden shrink-0 text-volt-deep sm:block" aria-hidden="true" />
            <p>
              Status changes are stored in this browser only. Stock levels and order totals are never
              adjusted, and cancelling does not restock items. No emails, labels or shipments are
              created.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="space-y-5">
          <section
            aria-labelledby="admin-order-items-heading"
            className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line bg-mist/50 px-5 py-3.5">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Line items / Snapshot
                </p>
                <h3
                  id="admin-order-items-heading"
                  className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] text-ink"
                >
                  Items
                </h3>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-500">
                {pluralize(order.itemCount, "item")}
              </span>
            </div>
            <ul className="divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-4 px-5 py-4">
                  <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-mist">
                    <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="text-sm font-semibold leading-snug text-ink">
                      <Link
                        href={`/product/${item.slug}`}
                        className="rounded-full underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                      >
                        {item.name}
                      </Link>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      SKU {item.sku} · Qty {item.quantity} × {formatCurrency(item.unitPriceCents)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Product snapshot saved with the order
                    </p>
                  </div>
                  <p className="shrink-0 self-center font-mono text-sm font-semibold tabular-nums text-ink">
                    {formatCurrency(item.lineTotalCents)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="admin-order-timeline-heading"
            className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Audit / Status history
                </p>
                <h3
                  id="admin-order-timeline-heading"
                  className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] text-ink"
                >
                  Status timeline
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {pluralize(order.statusHistory.length, "event")}
              </span>
            </div>
            <ol className="mt-5">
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
                        className="absolute left-[5px] top-4 h-[calc(100%-8px)] w-px bg-line"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative mt-1 size-3 shrink-0 rounded-full border-2",
                        isLast ? "border-volt bg-volt" : "border-slate-300 bg-white",
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <p className="text-sm font-semibold text-ink">{eventMeta.label}</p>
                        <p className="font-mono text-[11px] text-slate-500">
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
              aria-labelledby="admin-order-note-heading"
              className="rounded-[24px] border border-line border-l-4 border-l-volt bg-white p-5 sm:p-6"
            >
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Checkout / Customer note
              </p>
              <h3
                id="admin-order-note-heading"
                className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] text-ink"
              >
                Customer note
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {order.customerNote}
              </p>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section
            aria-labelledby="admin-order-summary-heading"
            className="relative overflow-hidden rounded-[26px] border border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_52%)] p-5 text-white shadow-[0_28px_55px_-38px_rgba(14,34,56,0.7)]"
          >
            <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Payment / Record
              </p>
              <h3
                id="admin-order-summary-heading"
                className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] text-white"
              >
                Payment summary
              </h3>
              <dl className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Merchandise</dt>
                  <dd className="font-mono font-semibold text-white">
                    {formatCurrency(order.merchandiseSubtotalCents)}
                  </dd>
                </div>
                {order.discountCents > 0 ? (
                  <div className="flex items-baseline justify-between gap-3 text-aqua">
                    <dt>Discount ({order.discountCode})</dt>
                    <dd className="font-mono font-semibold">−{formatCurrency(order.discountCents)}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Shipping ({order.shippingLabel})</dt>
                  <dd className="font-mono font-semibold text-white">
                    {order.shippingCents === 0 ? "Free" : formatCurrency(order.shippingCents)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Sales tax (8.25%)</dt>
                  <dd className="font-mono font-semibold text-white">{formatCurrency(order.taxCents)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-white/10 pt-3.5">
                <span className="font-display text-sm font-semibold text-white">Total</span>
                <span className="type-condensed text-2xl tracking-[-0.035em] text-aqua tabular-nums">
                  {formatCurrency(order.totalCents)}
                </span>
              </div>
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.055] px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
                <CreditCard size={14} className="mt-px shrink-0 text-aqua" aria-hidden="true" />
                <span>Demo order — no payment was collected and no charge was made.</span>
              </p>
            </div>
          </section>

          <section
            aria-labelledby="admin-order-delivery-heading"
            className="rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.32)]"
          >
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
              Logistics / Destination
            </p>
            <h3
              id="admin-order-delivery-heading"
              className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] text-ink"
            >
              Delivery
            </h3>

            <div className="mt-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <span className="flex size-6 items-center justify-center rounded-lg bg-mist text-volt-deep">
                  <MapPin size={13} aria-hidden="true" />
                </span>
                Shipping address
              </p>
              <address className="mt-2 pl-8 text-[13px] not-italic leading-relaxed text-slate-600">
                <span className="block font-semibold text-ink">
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

            <div className="mt-4 border-t border-line pt-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <span className="flex size-6 items-center justify-center rounded-lg bg-mist text-volt-deep">
                  <Truck size={13} aria-hidden="true" />
                </span>
                {order.shippingLabel}
              </p>
              <p className="mt-2 pl-8 text-xs leading-relaxed text-slate-600">
                {shippingOption.description} Estimate: {shippingOption.estimate.toLowerCase()}.
              </p>
            </div>

            <div className="mt-4 border-t border-line pt-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <span className="flex size-6 items-center justify-center rounded-lg bg-mist text-volt-deep">
                  <Mail size={13} aria-hidden="true" />
                </span>
                Customer
              </p>
              <div className="mt-2 pl-8 text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-ink">{order.customer.name}</p>
                <p className="break-words">{order.customer.email}</p>
                <p>Phone: {order.customer.phone}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {order.userId ? `Account: ${order.userId}` : "Guest checkout (not linked to an account)"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
