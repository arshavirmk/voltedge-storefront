"use client";

import { ArrowRight, CreditCard, Package, Plus, ReceiptText, Tag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { formatCurrency, formatShortDate, formatDateTime } from "@/lib/format";
import { ORDER_STATUS_META, ORDER_STATUSES, computeOrderMetrics } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import { AdminShell } from "./admin-shell";

function compactCurrency(cents: number): string {
  return `$${Math.round(cents / 100).toLocaleString("en-US")}`;
}

export function AdminDashboard() {
  return (
    <AdminShell active="overview">
      <AdminDashboardContent />
    </AdminShell>
  );
}

function AdminDashboardContent() {
  const orders = useDemoStore((state) => state.orders);
  const products = useDemoStore((state) => state.products);
  const metrics = computeOrderMetrics(orders, products);
  const recentOrders = [...orders]
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    .slice(0, 5);
  const productIds = new Set(products.map((product) => product.id));
  const maxDayRevenue = Math.max(...metrics.revenueByDay.map((day) => day.totalCents), 0);
  const weekTotal = metrics.revenueByDay.reduce((sum, day) => sum + day.totalCents, 0);
  const alertCount = metrics.lowStockProducts.length + metrics.outOfStockProducts.length;

  const stats: Array<{ label: string; value: string; hint: string; icon: LucideIcon }> = [
    {
      label: "Net revenue",
      value: formatCurrency(metrics.revenueCents),
      hint: "Excludes cancelled orders",
      icon: CreditCard,
    },
    {
      label: "Orders",
      value: String(metrics.orderCount),
      hint: `${metrics.activeOrders} active · ${metrics.cancelledOrders} cancelled`,
      icon: ReceiptText,
    },
    {
      label: "Avg. order value",
      value: formatCurrency(metrics.averageOrderValueCents),
      hint: "Across non-cancelled orders",
      icon: Tag,
    },
    {
      label: "Units sold",
      value: String(metrics.unitsSold),
      hint: "Items in non-cancelled orders",
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
            <span className="h-px w-5 bg-amber-600" aria-hidden="true" />
            Store overview / Local snapshot
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-[1.75rem]">
            Today at a glance
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            A local snapshot of catalog and order activity stored in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink href="/admin/products/new" size="sm">
            <Plus size={15} aria-hidden="true" />
            Add product
          </ButtonLink>
          <ResetDemoButton />
        </div>
      </div>

      <div className="grid gap-px border border-slate-300 bg-slate-300 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {String(index + 1).padStart(2, "0")} / {stat.label}
                  </p>
                  <p className="mt-2.5 font-display text-[28px] font-extrabold leading-none tracking-[-0.03em] text-navy-950 tabular-nums">
                    {stat.value}
                  </p>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
                  <Icon size={16} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-500">
                {stat.hint}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] xl:items-start">
        <div className="min-w-0 space-y-6">
          <section className="border border-slate-300 bg-white">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-300 px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Sales / 7-day window
                </p>
                <h3 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                  Revenue, last 7 days
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Non-cancelled order totals by day (UTC).
                </p>
              </div>
              <Badge tone={weekTotal > 0 ? "success" : "neutral"}>
                {formatCurrency(weekTotal)} this week
              </Badge>
            </div>

            <div className="p-5 sm:p-6">
              {weekTotal === 0 ? (
                <div className="border border-dashed border-slate-300 bg-canvas px-4 py-7 text-center">
                  <p className="text-sm font-semibold text-navy-900">
                    No non-cancelled orders in the last 7 days
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Older seed orders still count toward lifetime totals above.
                  </p>
                </div>
              ) : null}

              <ul
                className="mt-6 flex items-end gap-2 sm:gap-3"
                aria-label="Daily revenue for the last seven days"
              >
                {metrics.revenueByDay.map((day) => {
                  const heightPct =
                    maxDayRevenue > 0
                      ? Math.max(6, Math.round((day.totalCents / maxDayRevenue) * 100))
                      : 6;
                  const isPeak = maxDayRevenue > 0 && day.totalCents === maxDayRevenue;
                  return (
                    <li key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                      <span className="max-w-full truncate text-[10px] font-semibold tabular-nums text-slate-500">
                        {compactCurrency(day.totalCents)}
                      </span>
                      <div className="flex h-36 w-full items-end border-b border-slate-300 bg-[linear-gradient(to_top,#f1eee5_1px,transparent_1px)] bg-[length:100%_25%]">
                        <div
                          className={cn(
                            "w-full transition-[height] duration-500",
                            day.totalCents === 0
                              ? "bg-slate-200"
                              : isPeak
                                ? "bg-amber-500"
                                : "bg-navy-900",
                          )}
                          style={{ height: `${heightPct}%` }}
                          title={`${day.label}: ${formatCurrency(day.totalCents)}`}
                        />
                      </div>
                      <span className="text-[10.5px] font-semibold text-slate-500">
                        {formatShortDate(day.date)}
                      </span>
                      <span className="sr-only">{formatCurrency(day.totalCents)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section className="border border-slate-300 bg-white">
            <div className="border-b border-slate-300 px-5 py-4 sm:px-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Ranking / Units sold
              </p>
              <h3 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                Top products
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Ranked by units sold in non-cancelled orders.
              </p>
            </div>
            {metrics.topProducts.length === 0 ? (
              <p className="m-5 border border-dashed border-slate-300 bg-canvas px-4 py-6 text-center text-sm text-slate-600">
                No product sales yet. Completed demo checkouts will appear here.
              </p>
            ) : (
              <ol className="divide-y divide-slate-200">
                {metrics.topProducts.map((item, index) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3.5 px-5 py-3.5 sm:px-6"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center bg-navy-950 font-mono text-[11px] font-bold text-amber-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      {productIds.has(item.productId) ? (
                        <Link
                          href={`/admin/products/${item.productId}/edit`}
                          className="block truncate text-sm font-bold text-navy-950 underline-offset-4 hover:underline"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <span className="block truncate text-sm font-bold text-navy-950">
                          {item.name}
                        </span>
                      )}
                      <p className="text-xs text-slate-500">
                        {item.quantity} {item.quantity === 1 ? "unit" : "units"} sold
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] font-bold tabular-nums text-navy-950">
                      {formatCurrency(item.revenueCents)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section
            className={cn(
              "border border-slate-300 bg-white",
              alertCount > 0 && "border-t-[3px] border-t-amber-500",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Stock / Watchlist
                </p>
                <h3 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                  Inventory alerts
                </h3>
              </div>
              <Badge tone={alertCount > 0 ? "warning" : "success"}>
                {alertCount > 0 ? `${alertCount} need attention` : "All clear"}
              </Badge>
            </div>

            <div className="p-5">
              {alertCount === 0 ? (
                <p className="border border-dashed border-slate-300 bg-canvas px-4 py-5 text-sm text-slate-600">
                  Every demo product is above the low-stock threshold of 5 units.
                </p>
              ) : (
                <div className="space-y-4">
                  {metrics.outOfStockProducts.length > 0 ? (
                    <div>
                      <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.12em] text-red-700">
                        Out of stock
                      </p>
                      <ul className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
                        {metrics.outOfStockProducts.map((product) => (
                          <li
                            key={product.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="min-w-0 truncate text-sm font-semibold text-navy-950 underline-offset-4 hover:underline"
                            >
                              {product.name}
                            </Link>
                            <Badge tone="danger">0 left</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {metrics.lowStockProducts.length > 0 ? (
                    <div>
                      <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.12em] text-amber-700">
                        Low stock (5 or fewer)
                      </p>
                      <ul className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
                        {metrics.lowStockProducts.map((product) => (
                          <li
                            key={product.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="min-w-0 truncate text-sm font-semibold text-navy-950 underline-offset-4 hover:underline"
                            >
                              {product.name}
                            </Link>
                            <Badge tone="warning">{product.stock} left</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}

              <ButtonLink href="/admin/products" variant="outline" size="sm" className="mt-4 w-full">
                Manage inventory
              </ButtonLink>
            </div>
          </section>

          <section className="border border-slate-300 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-slate-300 px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Orders / Latest
                </p>
                <h3 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                  Recent orders
                </h3>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
              >
                View all
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="m-5 border border-dashed border-slate-300 bg-canvas px-4 py-5 text-sm text-slate-600">
                No orders yet. Complete a demo checkout to see it here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-600"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-[13px] font-bold text-navy-950">
                          {order.orderNumber}
                        </span>
                        <span className="mt-1 block truncate text-xs text-slate-500">
                          {order.customer.name} · {formatDateTime(order.placedAt)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        <Badge tone={ORDER_STATUS_META[order.status].tone}>{order.status}</Badge>
                        <span className="font-mono text-xs font-bold tabular-nums text-navy-950">
                          {formatCurrency(order.totalCents)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="relative overflow-hidden border border-navy-950 bg-navy-950 px-5 py-5 text-white">
            <div className="blueprint-grid absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                Pipeline / Status counts
              </p>
              <h3 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-white">
                Orders by status
              </h3>
              <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {ORDER_STATUSES.map((status) => (
                  <li key={status} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <Badge tone={ORDER_STATUS_META[status].tone}>{status}</Badge>
                    <span className="font-mono text-sm font-bold tabular-nums text-amber-400">
                      {metrics.statusCounts[status]}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Status changes are saved to this browser&rsquo;s local demo orders only.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
