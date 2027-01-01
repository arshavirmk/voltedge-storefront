"use client";

import {
  ArrowRight,
  CircleCheck,
  CreditCard,
  Info,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { AccountLayout } from "@/components/account/account-layout";
import {
  AccountLoadingSkeleton,
  AccountRequired,
} from "@/components/account/account-required";
import { useCurrentUser } from "@/components/account/use-current-user";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { formatCurrency, formatDate, pluralize } from "@/lib/format";
import { ORDER_STATUS_META, getAccountOrders } from "@/lib/orders";
import { useDemoStore } from "@/store/use-demo-store";
import type { DemoUser } from "@/types";

export function AccountOverview() {
  const { hydrated, user } = useCurrentUser();

  if (!hydrated) return <AccountLoadingSkeleton />;
  if (!user) return <AccountRequired redirect="/account" />;

  return (
    <AccountLayout active="overview">
      <OverviewContent user={user} />
    </AccountLayout>
  );
}

function OverviewContent({ user }: { user: DemoUser }) {
  const orders = useDemoStore((state) => state.orders);
  const accountOrders = getAccountOrders(orders, user);
  const openOrders = accountOrders.filter(
    (order) => order.status === "Processing" || order.status === "Packed" || order.status === "Shipped",
  ).length;
  const deliveredOrders = accountOrders.filter((order) => order.status === "Delivered").length;
  const totalSpentCents = accountOrders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.totalCents, 0);
  const recentOrders = accountOrders.slice(0, 3);
  const defaultAddress = user.addresses.find((address) => address.isDefault) ?? user.addresses[0];
  const firstName = user.name.split(" ")[0] || user.name;

  const stats = [
    {
      label: "Orders placed",
      value: String(accountOrders.length),
      hint: "All demo orders",
      icon: Package,
    },
    {
      label: "Open orders",
      value: String(openOrders),
      hint: "Processing to shipped",
      icon: Truck,
    },
    {
      label: "Delivered",
      value: String(deliveredOrders),
      hint: "Completed demo orders",
      icon: CircleCheck,
    },
    {
      label: "Total spent",
      value: formatCurrency(totalSpentCents),
      hint: "Excludes cancelled",
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-ink bg-[radial-gradient(circle_at_100%_0%,rgba(36,107,253,0.4),transparent_52%)] p-5 text-white sm:p-6">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
              Account overview
            </p>
            <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-white sm:text-4xl">
              Welcome back, {firstName}.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Track demo orders, manage delivery addresses and update the profile stored in this
              browser.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
            Local demo account
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-[22px] border border-line bg-white p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {stat.label}
                </p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-mist text-volt-deep">
                  <Icon size={15} aria-hidden="true" />
                </span>
              </div>
              <p className="type-condensed mt-3 break-words text-[clamp(1.6rem,8vw,2.4rem)] leading-none text-ink">
                {stat.value}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-500">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <section
          aria-labelledby="recent-orders-heading"
          className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_50px_-42px_rgba(14,34,56,0.4)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
            <h2
              id="recent-orders-heading"
              className="font-display text-[17px] font-semibold tracking-[-0.015em] text-ink"
            >
              Recent orders
            </h2>
            <Link
              href="/account/orders"
              className="rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
            >
              View all orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-mist text-volt-deep">
                <Package size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-ink">No demo orders yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
                Add something to your cart and complete the demo checkout — it will show up here.
              </p>
              <ButtonLink href="/shop" size="sm" className="mt-4">
                Browse the shop
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <li key={order.id}>
                    <Link
                      href={`/account/orders/${order.orderNumber}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition hover:bg-mist/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-volt sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-semibold tracking-wide text-ink">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(order.placedAt)} · {pluralize(order.itemCount, "item")}
                          {order.isSample ? " · sample order" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="font-mono text-sm font-semibold text-ink">
                          {formatCurrency(order.totalCents)}
                        </span>
                        <ArrowRight size={15} className="text-slate-500" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section
            aria-labelledby="default-address-heading"
            className="rounded-[24px] border border-line bg-white p-4 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)] sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="default-address-heading"
                className="font-display text-[15px] font-semibold tracking-[-0.015em] text-ink"
              >
                Default address
              </h2>
              <Link
                href="/account/addresses"
                className="rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
              >
                Manage
              </Link>
            </div>

            {defaultAddress ? (
              <div className="mt-3.5">
                <Badge tone="neutral">{defaultAddress.label}</Badge>
                <p className="mt-3 text-sm font-semibold text-ink">{defaultAddress.fullName}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {defaultAddress.street}
                  <br />
                  {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}
                  <br />
                  {defaultAddress.country}
                </p>
              </div>
            ) : (
              <div className="mt-3.5">
                <p className="text-sm leading-relaxed text-slate-600">
                  No saved addresses yet. Save one to speed up your next demo checkout.
                </p>
                <ButtonLink href="/account/addresses" variant="outline" size="sm" className="mt-3">
                  <MapPin size={14} aria-hidden="true" />
                  Add an address
                </ButtonLink>
              </div>
            )}
          </section>

          <section
            aria-labelledby="profile-summary-heading"
            className="rounded-[24px] border border-line bg-white p-4 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)] sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="profile-summary-heading"
                className="font-display text-[15px] font-semibold tracking-[-0.015em] text-ink"
              >
                Profile
              </h2>
              <Link
                href="/account/profile"
                className="rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 space-y-3 border-t border-line pt-3.5 text-sm">
              <div>
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Name
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{user.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Email
                </dt>
                <dd className="mt-0.5 break-all font-semibold text-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Phone
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">{user.phone || "Not provided"}</dd>
              </div>
            </dl>
          </section>

          <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-600">
            <Info size={15} className="mt-0.5 shrink-0 text-volt-deep" aria-hidden="true" />
            <span>
              Demo data only. Orders, addresses and profile settings live in this browser&apos;s local
              storage. Resetting the demo from the footer restores the original catalog and sample
              orders.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
