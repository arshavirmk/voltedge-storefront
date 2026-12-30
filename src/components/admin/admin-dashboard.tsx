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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-amber-600">Store overview</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
            Today at a glance
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            A local snapshot of catalog and order activity stored in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink href="/admin/products/new" variant="secondary" size="sm">
            <Plus size={15} aria-hidden="true" />
            Add product
          </ButtonLink>
          <ResetDemoButton />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  {stat.label}
                </p>
                <span className="flex size-8 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                  <Icon size={16} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 font-display text-[26px] font-extrabold leading-none tracking-[-0.03em] text-navy-950 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-slate-500">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] xl:items-start">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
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

            {weekTotal === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center">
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
                    <div className="flex h-32 w-full items-end">
                      <div
                        className={cn(
                          "w-full rounded-t-md transition-[height] duration-500",
                          day.totalCents === 0
                            ? "bg-slate-200"
                            : isPeak
                              ? "bg-amber-400"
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
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                  Top products
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Ranked by units sold in non-cancelled orders.
                </p>
              </div>
            </div>
            {metrics.topProducts.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                No product sales yet. Completed demo checkouts will appear here.
              </p>
            ) : (
              <ol className="mt-4 divide-y divide-slate-100">
                {metrics.topProducts.map((item, index) => (
                  <li key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      {productIds.has(item.productId) ? (
                        <Link
                          href={`/admin/products/${item.productId}/edit`}
                          className="block truncate text-sm font-bold text-navy-950 hover:underline"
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
                    <span className="shrink-0 text-sm font-bold tabular-nums text-navy-950">
                      {formatCurrency(item.revenueCents)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                Inventory alerts
              </h3>
              <Badge tone={alertCount > 0 ? "warning" : "success"}>
                {alertCount > 0 ? `${alertCount} need attention` : "All clear"}
              </Badge>
            </div>

            {alertCount === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600">
                Every demo product is above the low-stock threshold of 5 units.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {metrics.outOfStockProducts.length > 0 ? (
                  <div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-red-600">
                      Out of stock
                    </p>
                    <ul className="mt-2 space-y-2">
                      {metrics.outOfStockProducts.map((product) => (
                        <li key={product.id} className="flex items-center justify-between gap-3">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="min-w-0 truncate text-sm font-semibold text-navy-950 hover:underline"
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
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-amber-700">
                      Low stock (5 or fewer)
                    </p>
                    <ul className="mt-2 space-y-2">
                      {metrics.lowStockProducts.map((product) => (
                        <li key={product.id} className="flex items-center justify-between gap-3">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="min-w-0 truncate text-sm font-semibold text-navy-950 hover:underline"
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
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                Recent orders
              </h3>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-bold text-navy-800 hover:text-navy-950 hover:underline"
              >
                View all
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600">
                No orders yet. Complete a demo checkout to see it here.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-navy-950">
                          {order.orderNumber}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">
                          {order.customer.name} · {formatDateTime(order.placedAt)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <Badge tone={ORDER_STATUS_META[order.status].tone}>{order.status}</Badge>
                        <span className="text-xs font-bold tabular-nums text-navy-950">
                          {formatCurrency(order.totalCents)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
              Orders by status
            </h3>
            <ul className="mt-4 space-y-2.5">
              {ORDER_STATUSES.map((status) => (
                <li key={status} className="flex items-center justify-between gap-3 text-sm">
                  <Badge tone={ORDER_STATUS_META[status].tone}>{status}</Badge>
                  <span className="font-bold tabular-nums text-navy-950">
                    {metrics.statusCounts[status]}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Status changes are saved to this browser&rsquo;s local demo orders only.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
