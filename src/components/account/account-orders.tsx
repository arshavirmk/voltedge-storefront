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
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <span className="relative flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
          <Package size={26} aria-hidden="true" />
        </span>
        <h2 className="type-condensed relative mt-6 text-3xl leading-tight tracking-[-0.035em] text-ink">
          No demo orders yet
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
          Orders placed with the demo checkout — or with this account&apos;s email as a guest — appear
          here. Complete a demo checkout to see one.
        </p>
        <ButtonLink href="/shop" className="relative mt-6">
          Browse the shop
          <ArrowRight size={16} aria-hidden="true" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-slate-500">Order register</p>
          <h2 className="type-condensed mt-1 text-3xl leading-tight tracking-[-0.035em] text-ink">
            {pluralize(accountOrders.length, "order")}
          </h2>
          <p className="mt-1.5 text-xs text-slate-500">
            Newest first. Includes seeded sample orders and orders placed in this browser.
          </p>
        </div>
        <Link
          href="/shop"
          className="rounded-full text-xs font-semibold text-volt-deep underline decoration-volt decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          Continue shopping
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filter orders by status"
        className="mt-5 flex flex-wrap gap-2 border-y border-line py-3.5"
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
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
                isActive
                  ? "border-volt bg-volt text-white"
                  : "border-line bg-white text-slate-600 hover:border-volt/40 hover:text-ink",
              )}
            >
              {option === "all" ? "All" : option}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none",
                  isActive ? "bg-white text-volt-deep" : "bg-mist text-slate-500",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="mt-5 rounded-[24px] border border-dashed border-line bg-white/70 p-8 text-center">
          <p className="text-sm font-semibold text-ink">No orders with this status</p>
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
    <article className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_22px_48px_-42px_rgba(14,34,56,0.38)] transition-colors hover:border-volt/30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist/70 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link
            href={`/account/orders/${order.orderNumber}`}
            className="rounded-full font-mono text-sm font-semibold tracking-wide text-ink underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            {order.orderNumber}
          </Link>
          <span className="text-xs text-slate-500">Placed {formatDate(order.placedAt)}</span>
          {order.isSample ? <Badge tone="neutral">Sample</Badge> : null}
        </div>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>

      <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex shrink-0 -space-x-2">
            {visibleItems.map((item) => (
              <div
                key={item.productId}
                className="relative size-12 overflow-hidden rounded-[14px] border-2 border-white bg-mist shadow-sm"
              >
                <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
              </div>
            ))}
            {extraItems > 0 ? (
              <span className="relative flex size-12 items-center justify-center rounded-[14px] border-2 border-white bg-ink font-mono text-[11px] font-semibold text-aqua shadow-sm">
                +{extraItems}
              </span>
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{pluralize(order.itemCount, "item")}</p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
              {order.items.map((item) => item.name).join(", ")}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
          <div className="text-left sm:text-right">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
              Order total
            </p>
            <p className="mt-0.5 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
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
