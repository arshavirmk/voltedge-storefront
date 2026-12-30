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
      tone: "bg-navy-50 text-navy-800",
    },
    {
      label: "Open orders",
      value: String(openOrders),
      hint: "Processing to shipped",
      icon: Truck,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Delivered",
      value: String(deliveredOrders),
      hint: "Completed demo orders",
      icon: CircleCheck,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total spent",
      value: formatCurrency(totalSpentCents),
      hint: "Excludes cancelled",
      icon: CreditCard,
      tone: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-amber-600">Account overview</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
              Welcome back, {firstName}.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Track demo orders, manage delivery addresses and update the profile stored in this
              browser.
            </p>
          </div>
          <Badge tone="info">Local demo account</Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-slate-500">
                  {stat.label}
                </p>
                <span className={cnTone(stat.tone)}>
                  <Icon size={15} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 truncate font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <section
          aria-labelledby="recent-orders-heading"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
            <h2
              id="recent-orders-heading"
              className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950"
            >
              Recent orders
            </h2>
            <Link
              href="/account/orders"
              className="rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
            >
              View all orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
                <Package size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-bold text-navy-950">No demo orders yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
                Add something to your cart and complete the demo checkout — it will show up here.
              </p>
              <ButtonLink href="/shop" variant="secondary" size="sm" className="mt-4">
                Browse the shop
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <li key={order.id}>
                    <Link
                      href={`/account/orders/${order.orderNumber}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-500 sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold tracking-wide text-navy-950">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDate(order.placedAt)} · {pluralize(order.itemCount, "item")}
                          {order.isSample ? " · sample order" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="text-sm font-extrabold text-navy-950">
                          {formatCurrency(order.totalCents)}
                        </span>
                        <ArrowRight size={15} className="text-slate-400" aria-hidden="true" />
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
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="default-address-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Default address
              </h2>
              <Link
                href="/account/addresses"
                className="rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
              >
                Manage
              </Link>
            </div>

            {defaultAddress ? (
              <div className="mt-3">
                <Badge tone="neutral">{defaultAddress.label}</Badge>
                <p className="mt-2.5 text-sm font-bold text-navy-950">{defaultAddress.fullName}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {defaultAddress.street}
                  <br />
                  {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}
                  <br />
                  {defaultAddress.country}
                </p>
              </div>
            ) : (
              <div className="mt-3">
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
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="profile-summary-heading"
                className="font-display text-base font-bold tracking-[-0.02em] text-navy-950"
              >
                Profile
              </h2>
              <Link
                href="/account/profile"
                className="rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Name
                </dt>
                <dd className="font-semibold text-navy-950">{user.name}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Email
                </dt>
                <dd className="break-all font-semibold text-navy-950">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Phone
                </dt>
                <dd className="font-semibold text-navy-950">{user.phone || "Not provided"}</dd>
              </div>
            </dl>
          </section>

          <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-xs leading-relaxed text-slate-600 shadow-sm">
            <Info size={15} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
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

function cnTone(classes: string): string {
  return `flex size-8 shrink-0 items-center justify-center rounded-lg ${classes}`;
}
