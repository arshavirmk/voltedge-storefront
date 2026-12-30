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
      <div className="relative mx-auto max-w-xl border border-slate-300 bg-white p-7 shadow-[8px_8px_0_0_#d5d0c2] sm:p-10">
        <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
        <span className="flex size-14 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
          <PackageSearch size={25} aria-hidden="true" />
        </span>
        <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
          Order register / Missing
        </p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950">
          Order not found
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          We couldn&apos;t find order{" "}
          <span className="font-mono font-semibold">{orderNumber}</span> in this browser&rsquo;s local
          demo orders. It may have been mistyped, or the demo data may have been reset.
        </p>
        <ButtonLink href="/admin/orders" className="mt-6">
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
        className="inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to orders
      </Link>

      <div className="relative mt-4 overflow-hidden border border-slate-300 border-t-[3px] border-t-amber-500 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
              Order management / Local register
            </p>
            <h2 className="mt-2 font-mono text-2xl font-extrabold tracking-tight text-navy-950 sm:text-[1.75rem]">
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
          <p className="mt-4 flex items-start gap-2 border border-slate-200 bg-canvas px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <Info size={14} className="mt-px shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              This is one of the seeded sample orders included with the demo. Status changes here
              update the local copy in this browser only.
            </span>
          </p>
        ) : null}
      </div>

      <section
        aria-labelledby="admin-order-status-heading"
        className="mt-5 border border-slate-300 bg-white"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-300 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Fulfilment / Workflow
            </p>
            <h3
              id="admin-order-status-heading"
              className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950"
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
          <p className="border-l-2 border-amber-500 bg-canvas px-3.5 py-3 text-[13px] leading-relaxed text-slate-600">
            <span className="font-bold text-navy-950">Current status: {meta.label}.</span>{" "}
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
                    "rounded-[2px]",
                    isCurrent &&
                      "border-navy-950 bg-navy-50 text-navy-950 disabled:opacity-100",
                  )}
                >
                  {isCurrent ? <Check size={14} aria-hidden="true" /> : null}
                  {statusMeta.label}
                  {isCurrent ? <span className="sr-only"> (current status)</span> : null}
                </Button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border border-slate-200 bg-canvas/70 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:flex-row sm:items-start">
            <Info size={14} className="mt-px hidden shrink-0 text-slate-400 sm:block" aria-hidden="true" />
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
            className="border border-slate-300 bg-white"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-300 bg-canvas/60 px-5 py-3.5">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Line items / Snapshot
                </p>
                <h3
                  id="admin-order-items-heading"
                  className="mt-0.5 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
                >
                  Items
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500">
                {pluralize(order.itemCount, "item")}
              </span>
            </div>
            <ul className="divide-y divide-slate-200">
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-4 px-5 py-4">
                  <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden border border-slate-200 bg-canvas">
                    <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                  </span>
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
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Product snapshot saved with the order
                    </p>
                  </div>
                  <p className="shrink-0 self-center font-mono text-sm font-extrabold tabular-nums text-navy-950">
                    {formatCurrency(item.lineTotalCents)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="admin-order-timeline-heading"
            className="border border-slate-300 bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Audit / Status history
                </p>
                <h3
                  id="admin-order-timeline-heading"
                  className="mt-0.5 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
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
                        className="absolute left-[5px] top-4 h-[calc(100%-8px)] w-px bg-slate-300"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative mt-1 size-3 shrink-0 border-2",
                        isLast ? "border-navy-900 bg-amber-500" : "border-slate-300 bg-white",
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <p className="text-sm font-bold text-navy-950">{eventMeta.label}</p>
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
              className="border border-slate-300 bg-white p-5 sm:p-6"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Checkout / Customer note
              </p>
              <h3
                id="admin-order-note-heading"
                className="mt-0.5 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Customer note
              </h3>
              <p className="mt-2 whitespace-pre-line border-l-2 border-amber-500 pl-3 text-sm leading-relaxed text-slate-600">
                {order.customerNote}
              </p>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section
            aria-labelledby="admin-order-summary-heading"
            className="relative overflow-hidden border border-navy-950 bg-navy-950 p-5 text-white"
          >
            <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                Payment / Record
              </p>
              <h3
                id="admin-order-summary-heading"
                className="mt-0.5 font-display text-base font-bold tracking-[-0.02em] text-white"
              >
                Payment summary
              </h3>
              <dl className="mt-4 space-y-2.5 border-t border-white/15 pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-300">Merchandise</dt>
                  <dd className="font-mono font-semibold text-white">
                    {formatCurrency(order.merchandiseSubtotalCents)}
                  </dd>
                </div>
                {order.discountCents > 0 ? (
                  <div className="flex items-baseline justify-between gap-3 text-amber-300">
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
              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-white/20 pt-3.5">
                <span className="font-display text-sm font-bold text-white">Total</span>
                <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-amber-400 tabular-nums">
                  {formatCurrency(order.totalCents)}
                </span>
              </div>
              <p className="mt-4 flex items-start gap-2 border border-white/15 bg-white/[0.05] px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
                <CreditCard size={14} className="mt-px shrink-0 text-amber-400" aria-hidden="true" />
                <span>Demo order — no payment was collected and no charge was made.</span>
              </p>
            </div>
          </section>

          <section
            aria-labelledby="admin-order-delivery-heading"
            className="border border-slate-300 bg-white p-5"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Logistics / Destination
            </p>
            <h3
              id="admin-order-delivery-heading"
              className="mt-0.5 font-display text-base font-bold tracking-[-0.02em] text-navy-950"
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

            <div className="mt-4 border-t border-slate-200 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Truck size={14} className="text-amber-600" aria-hidden="true" />
                {order.shippingLabel}
              </p>
              <p className="mt-1.5 pl-[22px] text-xs leading-relaxed text-slate-600">
                {shippingOption.description} Estimate: {shippingOption.estimate.toLowerCase()}.
              </p>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-navy-950">
                <Mail size={14} className="text-amber-600" aria-hidden="true" />
                Customer
              </p>
              <div className="mt-1.5 pl-[22px] text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-navy-950">{order.customer.name}</p>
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
