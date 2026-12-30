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
      <div className="relative overflow-hidden border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white sm:p-6">
        <div className="blueprint-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-400">
              Account overview
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl">
              Welcome back, {firstName}.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Track demo orders, manage delivery addresses and update the profile stored in this
              browser.
            </p>
          </div>
          <span className="inline-flex items-center border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-200">
            Local demo account
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border border-slate-300 bg-slate-300 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  {stat.label}
                </p>
                <span className={cnTone()}>
                  <Icon size={15} aria-hidden="true" />
                </span>
              </div>
              <p className="type-condensed mt-3 truncate text-[2.4rem] leading-none text-navy-950">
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
          className="overflow-hidden border border-slate-300 bg-white"
        >
          <div className="flex items-center justify-between gap-3 border-b-2 border-navy-950 px-4 py-3.5 sm:px-5">
            <h2
              id="recent-orders-heading"
              className="font-display text-[17px] font-extrabold uppercase tracking-[-0.01em] text-navy-950"
            >
              Recent orders
            </h2>
            <Link
              href="/account/orders"
              className="rounded-sm text-xs font-bold text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-navy-950 hover:decoration-navy-950"
            >
              View all orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <span className="mx-auto flex size-12 items-center justify-center border border-slate-300 bg-canvas text-navy-800">
                <Package size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-bold text-navy-950">No demo orders yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
                Add something to your cart and complete the demo checkout — it will show up here.
              </p>
              <ButtonLink href="/shop" size="sm" className="mt-4">
                Browse the shop
                <ArrowRight size={14} aria-hidden="true" />
              </ButtonLink>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {recentOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <li key={order.id}>
                    <Link
                      href={`/account/orders/${order.orderNumber}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-600 sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold tracking-wide text-navy-950">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(order.placedAt)} · {pluralize(order.itemCount, "item")}
                          {order.isSample ? " · sample order" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="font-mono text-sm font-bold text-navy-950">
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
            className="border border-slate-300 border-t-2 border-t-navy-950 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="default-address-heading"
                className="font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
              >
                Default address
              </h2>
              <Link
                href="/account/addresses"
                className="rounded-sm text-xs font-bold text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-navy-950 hover:decoration-navy-950"
              >
                Manage
              </Link>
            </div>

            {defaultAddress ? (
              <div className="mt-3.5">
                <Badge tone="neutral">{defaultAddress.label}</Badge>
                <p className="mt-3 text-sm font-bold text-navy-950">{defaultAddress.fullName}</p>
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
            className="border border-slate-300 border-t-2 border-t-navy-950 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="profile-summary-heading"
                className="font-display text-[15px] font-extrabold uppercase tracking-[-0.005em] text-navy-950"
              >
                Profile
              </h2>
              <Link
                href="/account/profile"
                className="rounded-sm text-xs font-bold text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-navy-950 hover:decoration-navy-950"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 space-y-3 border-t border-slate-200 pt-3.5 text-sm">
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Name
                </dt>
                <dd className="mt-0.5 font-semibold text-navy-950">{user.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Email
                </dt>
                <dd className="mt-0.5 break-all font-semibold text-navy-950">{user.email}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Phone
                </dt>
                <dd className="mt-0.5 font-semibold text-navy-950">{user.phone || "Not provided"}</dd>
              </div>
            </dl>
          </section>

          <div className="flex items-start gap-2.5 border border-slate-300 border-l-[3px] border-l-amber-500 bg-canvas px-4 py-3.5 text-xs leading-relaxed text-slate-600">
            <Info size={15} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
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

function cnTone(): string {
  return "flex size-8 shrink-0 items-center justify-center border border-slate-300 bg-canvas text-amber-700";
}
