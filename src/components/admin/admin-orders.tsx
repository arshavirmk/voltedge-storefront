"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { formatCurrency, formatDateTime, pluralize } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/orders";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";
import { useDemoStore } from "@/store/use-demo-store";

type StatusFilter = "All" | OrderStatus;

export function AdminOrders() {
  return (
    <AdminShell active="orders">
      <AdminOrdersContent />
    </AdminShell>
  );
}

function AdminOrdersContent() {
  const orders = useDemoStore((state) => state.orders);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [search, setSearch] = useState("");

  const sorted = [...orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  const query = search.trim().toLowerCase();
  const counts: Record<StatusFilter, number> = {
    All: orders.length,
    Processing: 0,
    Packed: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  for (const order of orders) counts[order.status] += 1;

  const filtered = sorted.filter((order) => {
    if (statusFilter !== "All" && order.status !== statusFilter) return false;
    if (!query) return true;
    const haystack = [
      order.orderNumber,
      order.customer.name,
      order.customer.email,
      order.shippingAddress.city,
      order.shippingAddress.country,
      order.discountCode ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
  const hasFilters = query !== "" || statusFilter !== "All";
  const activeCount = counts.Processing + counts.Packed + counts.Shipped;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-slate-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
            <span className="h-px w-5 bg-amber-600" aria-hidden="true" />
            Fulfilment / Register
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-[1.75rem]">
            Orders
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {activeCount} {activeCount === 1 ? "order needs" : "orders need"} fulfilment out of{" "}
            {pluralize(orders.length, "local demo order")}. Newest orders appear first.
          </p>
        </div>
        <ButtonLink href="/admin/products" variant="outline" size="sm">
          Manage products
        </ButtonLink>
      </div>

      <div className="mt-5 border border-slate-300 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-canvas/70 px-4 py-2.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Filter / Order queue
          </p>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700">
            {activeCount} active · {counts.Cancelled} cancelled
          </p>
        </div>
        <div className="flex flex-col gap-4 p-4">
          <div>
            <label htmlFor="admin-order-search" className="field-label">
              Search orders
            </label>
            <Input
              id="admin-order-search"
              type="search"
              placeholder="Search order number, customer, email or city…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by order status"
          >
            {(["All", ...ORDER_STATUSES] as StatusFilter[]).map((status) => {
              const selected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600",
                    selected
                      ? "border-navy-950 bg-navy-950 text-white"
                      : "border-slate-300 bg-white text-slate-600 hover:border-navy-900 hover:text-navy-950",
                  )}
                >
                  {status === "All" ? "All" : ORDER_STATUS_META[status].label}
                  <span
                    className={cn(
                      "px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums",
                      selected ? "bg-amber-500 text-black" : "bg-canvas text-slate-500",
                    )}
                  >
                    {counts[status]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {hasFilters ? (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-canvas/40 px-4 py-2.5">
            <p className="text-xs text-slate-500">
              Showing {filtered.length} of {pluralize(orders.length, "order")}.
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 border border-slate-300 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-canvas/70 px-4 py-2.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Order rows / {filtered.length} shown
          </p>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Newest first
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <caption className="sr-only">Local demo orders, newest first</caption>
            <thead>
              <tr className="border-b border-slate-300 bg-white text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th scope="col" className="px-4 py-3 font-mono font-bold">
                  Order
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-bold">
                  Placed
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-bold">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-bold">
                  Items
                </th>
                <th scope="col" className="px-4 py-3 text-right font-mono font-bold">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 font-mono font-bold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right font-mono font-bold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <p className="text-sm font-bold text-navy-950">
                      {orders.length === 0 ? "No orders yet" : "No orders match those filters"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {orders.length === 0
                        ? "Complete a demo checkout from the storefront and it will appear here."
                        : "Try a different status, order number or customer."}
                    </p>
                    {hasFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    ) : (
                      <ButtonLink href="/shop" variant="outline" size="sm" className="mt-4">
                        Browse the shop
                      </ButtonLink>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="align-middle transition-colors hover:bg-canvas/60">
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="rounded-sm font-mono text-[13px] font-bold text-navy-950 underline-offset-4 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                      {formatDateTime(order.placedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="block max-w-[210px] truncate text-[13px] font-semibold text-navy-950">
                        {order.customer.name}
                      </span>
                      <span className="mt-0.5 block max-w-[210px] truncate text-xs text-slate-500">
                        {order.customer.email}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                      {pluralize(order.itemCount, "item")}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-[13px] font-bold tabular-nums text-navy-950">
                      {formatCurrency(order.totalCents)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Badge tone={ORDER_STATUS_META[order.status].tone}>
                        {ORDER_STATUS_META[order.status].label}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <ButtonLink
                        href={`/admin/orders/${order.orderNumber}`}
                        variant="outline"
                        size="sm"
                      >
                        Manage
                        <ArrowRight size={14} aria-hidden="true" />
                      </ButtonLink>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 border-l-2 border-slate-300 pl-3 text-xs leading-relaxed text-slate-500">
        Status changes are saved to this browser&rsquo;s local demo orders and update the
        customer-facing timeline immediately. They never adjust product stock.
      </p>
    </div>
  );
}
