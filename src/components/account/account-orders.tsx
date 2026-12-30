"use client";

import { ArrowRight, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AccountLayout } from "@/components/account/account-layout";
import {
  AccountLoadingSkeleton,
  AccountRequired,
} from "@/components/account/account-required";
import { useCurrentUser } from "@/components/account/use-current-user";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatCurrency, formatDate, pluralize } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_META, getAccountOrders } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import type { DemoUser, Order, OrderStatus } from "@/types";

function OrdersContent({ user }: { user: DemoUser }) {
  const orders = useDemoStore((state) => state.orders);
  const accountOrders = getAccountOrders(orders, user);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const statusesPresent = ORDER_STATUSES.filter((status) =>
    accountOrders.some((order) => order.status === status),
  );
  const filterOptions: Array<"all" | OrderStatus> = ["all", ...statusesPresent];
  const visibleOrders =
    filter === "all" ? accountOrders : accountOrders.filter((order) => order.status === filter);

  if (accountOrders.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <Package size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
          No demo orders yet
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Orders placed with the demo checkout — or with this account&apos;s email as a guest — appear
          here. Complete a demo checkout to see one.
        </p>
        <ButtonLink href="/shop" variant="secondary" className="mt-6">
          Browse the shop
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.03em] text-navy-950">
            {pluralize(accountOrders.length, "order")}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Newest first. Includes seeded sample orders and orders placed in this browser.
          </p>
        </div>
        <Link
          href="/shop"
          className="rounded-sm text-xs font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
        >
          Continue shopping
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filter orders by status"
        className="mt-4 flex flex-wrap gap-2"
      >
        {filterOptions.map((option) => {
          const count =
            option === "all"
              ? accountOrders.length
              : accountOrders.filter((order) => order.status === option).length;
          const isActive = filter === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(option)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500",
                isActive
                  ? "border-navy-950 bg-navy-950 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-navy-300 hover:text-navy-950",
              )}
            >
              {option === "all" ? "All" : option}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none",
                  isActive ? "bg-white/15 text-amber-300" : "bg-slate-100 text-slate-500",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-bold text-navy-950">No orders with this status</p>
          <p className="mt-1 text-[13px] text-slate-600">
            Try a different filter to see the rest of your demo orders.
          </p>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setFilter("all")}>
            Show all orders
          </Button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {visibleOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const meta = ORDER_STATUS_META[order.status];
  const visibleItems = order.items.slice(0, 4);
  const extraItems = order.items.length - visibleItems.length;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link
            href={`/account/orders/${order.orderNumber}`}
            className="rounded-sm font-mono text-sm font-extrabold tracking-wide text-navy-950 underline-offset-4 hover:underline"
          >
            {order.orderNumber}
          </Link>
          <span className="text-xs text-slate-500">Placed {formatDate(order.placedAt)}</span>
          {order.isSample ? <Badge tone="neutral">Sample</Badge> : null}
        </div>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>

      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex shrink-0 -space-x-3">
            {visibleItems.map((item) => (
              <div
                key={item.productId}
                className="relative size-12 overflow-hidden rounded-lg border-2 border-white bg-slate-100 ring-1 ring-slate-200"
              >
                <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
              </div>
            ))}
            {extraItems > 0 ? (
              <span className="flex size-12 items-center justify-center rounded-lg border-2 border-white bg-navy-950 text-[11px] font-bold text-white ring-1 ring-slate-200">
                +{extraItems}
              </span>
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy-950">{pluralize(order.itemCount, "item")}</p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
              {order.items.map((item) => item.name).join(", ")}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
          <div className="text-left sm:text-right">
            <p className="text-[11px] text-slate-500">Order total</p>
            <p className="text-base font-extrabold text-navy-950">
              {formatCurrency(order.totalCents)}
            </p>
          </div>
          <ButtonLink
            href={`/account/orders/${order.orderNumber}`}
            variant="outline"
            size="sm"
          >
            View order
            <ArrowRight size={14} aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

export function AccountOrders() {
  const { hydrated, user } = useCurrentUser();

  if (!hydrated) return <AccountLoadingSkeleton />;
  if (!user) return <AccountRequired redirect="/account/orders" />;

  return (
    <AccountLayout active="orders">
      <OrdersContent user={user} />
    </AccountLayout>
  );
}
