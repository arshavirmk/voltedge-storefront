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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-amber-600">Fulfilment</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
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

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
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
          <div className="flex flex-wrap items-center gap-1.5 lg:justify-end" role="group" aria-label="Filter by order status">
            {(["All", ...ORDER_STATUSES] as StatusFilter[]).map((status) => {
              const selected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500",
                    selected
                      ? "border-navy-950 bg-navy-950 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-navy-300 hover:text-navy-950",
                  )}
                >
                  {status === "All" ? "All" : ORDER_STATUS_META[status].label}
                  <span
                    className={cn(
                      "ml-1.5 tabular-nums",
                      selected ? "text-amber-400" : "text-slate-500",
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
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Showing {filtered.length} of {pluralize(orders.length, "order")}.
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <caption className="sr-only">Local demo orders, newest first</caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                <th scope="col" className="px-4 py-3 font-extrabold">
                  Order
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  Placed
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  Items
                </th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 font-extrabold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <p className="text-sm font-semibold text-navy-950">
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
                  <tr key={order.id} className="align-middle hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="font-mono text-[13px] font-bold text-navy-950 underline-offset-4 hover:underline"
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
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold tabular-nums text-navy-950">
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

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Status changes are saved to this browser&rsquo;s local demo orders and update the
        customer-facing timeline immediately. They never adjust product stock.
      </p>
    </div>
  );
}
