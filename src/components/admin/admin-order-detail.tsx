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
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <PackageSearch size={25} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
          Order not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          We couldn&apos;t find order{" "}
          <span className="font-mono font-semibold">{orderNumber}</span> in this browser&rsquo;s local
          demo orders. It may have been mistyped, or the demo data may have been reset.
        </p>
        <ButtonLink href="/admin/orders" variant="secondary" className="mt-6">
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
        className="inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-navy-800 underline decoration-slate-300 underline-offset-4 hover:decoration-navy-800"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to orders
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-amber-600">Order management</p>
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
              This is one of the seeded sample orders included with the demo. Status changes here
              update the local copy in this browser only.
            </span>
          </p>
        ) : null}
      </div>

      <section
        aria-labelledby="admin-order-status-heading"
        className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3
              id="admin-order-status-heading"
              className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950"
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

        <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-3 text-[13px] leading-relaxed text-slate-600">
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

        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:flex-row sm:items-start">
          <Info size={14} className="mt-px hidden shrink-0 text-slate-400 sm:block" aria-hidden="true" />
          <p>
            Status changes are stored in this browser only. Stock levels and order totals are never
            adjusted, and cancelling does not restock items. No emails, labels or shipments are
            created.
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="space-y-5">
          <section
            aria-labelledby="admin-order-items-heading"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <h3
                id="admin-order-items-heading"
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
                  <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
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
                  <p className="shrink-0 self-center text-sm font-extrabold tabular-nums text-navy-950">
                    {formatCurrency(item.lineTotalCents)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="admin-order-timeline-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3
                id="admin-order-timeline-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Status timeline
              </h3>
              <span className="text-xs text-slate-500">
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
              aria-labelledby="admin-order-note-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h3
                id="admin-order-note-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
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
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
          >
            <h3
              id="admin-order-summary-heading"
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
              <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-navy-950 tabular-nums">
                {formatCurrency(order.totalCents)}
              </span>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] leading-relaxed text-slate-600">
              <CreditCard size={14} className="mt-px shrink-0 text-slate-400" aria-hidden="true" />
              <span>Demo order — no payment was collected and no charge was made.</span>
            </p>
          </section>

          <section
            aria-labelledby="admin-order-delivery-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3
              id="admin-order-delivery-heading"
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
