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
    <div className="space-y-5">
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2 text-volt-deep">
            <span className="h-px w-5 bg-volt" aria-hidden="true" />
            Store overview / Local snapshot
          </p>
          <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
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

      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_50%)] p-4 text-white sm:p-5">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-[20px] border border-white/10 bg-white/[0.055] p-4 backdrop-blur-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-300">
                    {String(index + 1).padStart(2, "0")} / {stat.label}
                  </p>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-aqua/15 text-aqua">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                </div>
                <p className="type-condensed mt-3 text-[2rem] leading-none tracking-[-0.035em] text-white tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-2.5 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                  {stat.hint}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] xl:items-start">
        <div className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Sales / 7-day window
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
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
                <div className="mb-5 rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-5 text-center">
                  <p className="text-sm font-semibold text-ink">
                    No non-cancelled orders in the last 7 days
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Older seed orders still count toward lifetime totals above.
                  </p>
                </div>
              ) : null}

              <ul
                className="flex items-end gap-2 sm:gap-3"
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
                      <span className="max-w-full truncate font-mono text-[10px] font-semibold tabular-nums text-slate-500">
                        {compactCurrency(day.totalCents)}
                      </span>
                      <div className="flex h-36 w-full items-end rounded-t-lg bg-[linear-gradient(to_top,#e8eef4_1px,transparent_1px)] bg-[length:100%_25%]">
                        <div
                          className={cn(
                            "w-full rounded-t-md transition-[height] duration-500",
                            day.totalCents === 0
                              ? "bg-slate-200"
                              : isPeak
                                ? "bg-gradient-to-t from-volt to-aqua"
                                : "bg-ink/80",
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

          <section className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Ranking / Units sold
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                Top products
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Ranked by units sold in non-cancelled orders.
              </p>
            </div>
            {metrics.topProducts.length === 0 ? (
              <p className="m-5 rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-6 text-center text-sm text-slate-600">
                No product sales yet. Completed demo checkouts will appear here.
              </p>
            ) : (
              <ol className="divide-y divide-line">
                {metrics.topProducts.map((item, index) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3.5 px-5 py-3.5 sm:px-6"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-[11px] font-semibold text-aqua">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      {productIds.has(item.productId) ? (
                        <Link
                          href={`/admin/products/${item.productId}/edit`}
                          className="block truncate text-sm font-semibold text-ink underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <span className="block truncate text-sm font-semibold text-ink">
                          {item.name}
                        </span>
                      )}
                      <p className="text-xs text-slate-500">
                        {item.quantity} {item.quantity === 1 ? "unit" : "units"} sold
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-ink">
                      {formatCurrency(item.revenueCents)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section
            className={cn(
              "overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]",
              alertCount > 0 && "border-t-4 border-t-volt",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Stock / Watchlist
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                  Inventory alerts
                </h3>
              </div>
              <Badge tone={alertCount > 0 ? "warning" : "success"}>
                {alertCount > 0 ? `${alertCount} need attention` : "All clear"}
              </Badge>
            </div>

            <div className="p-5">
              {alertCount === 0 ? (
                <p className="rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-5 text-sm text-slate-600">
                  Every demo product is above the low-stock threshold of 5 units.
                </p>
              ) : (
                <div className="space-y-4">
                  {metrics.outOfStockProducts.length > 0 ? (
                    <div>
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-red-700">
                        Out of stock
                      </p>
                      <ul className="mt-2 divide-y divide-line border-y border-line">
                        {metrics.outOfStockProducts.map((product) => (
                          <li
                            key={product.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="min-w-0 truncate text-sm font-semibold text-ink underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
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
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-volt-deep">
                        Low stock (5 or fewer)
                      </p>
                      <ul className="mt-2 divide-y divide-line border-y border-line">
                        {metrics.lowStockProducts.map((product) => (
                          <li
                            key={product.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="min-w-0 truncate text-sm font-semibold text-ink underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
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

          <section className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Orders / Latest
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                  Recent orders
                </h3>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
              >
                View all
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="m-5 rounded-2xl border border-dashed border-line bg-mist/70 px-4 py-5 text-sm text-slate-600">
                No orders yet. Complete a demo checkout to see it here.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-mist/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-volt"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-[13px] font-semibold text-ink">
                          {order.orderNumber}
                        </span>
                        <span className="mt-1 block truncate text-xs text-slate-500">
                          {order.customer.name} · {formatDateTime(order.placedAt)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        <Badge tone={ORDER_STATUS_META[order.status].tone}>{order.status}</Badge>
                        <span className="font-mono text-xs font-semibold tabular-nums text-ink">
                          {formatCurrency(order.totalCents)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="relative overflow-hidden rounded-[24px] border border-white/10 bg-ink px-5 py-5 text-white shadow-[0_24px_50px_-38px_rgba(14,34,56,0.65)]">
            <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
                Pipeline / Status counts
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-white">
                Orders by status
              </h3>
              <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {ORDER_STATUSES.map((status) => (
                  <li key={status} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <Badge tone={ORDER_STATUS_META[status].tone}>{status}</Badge>
                    <span className="font-mono text-sm font-semibold tabular-nums text-aqua">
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
