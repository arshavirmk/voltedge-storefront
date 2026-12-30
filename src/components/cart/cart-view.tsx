"use client";

import {
  ArrowRight,
  Check,
  CircleAlert,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { BRAND_MAP } from "@/data/brands";
import { formatCurrency, pluralize } from "@/lib/format";
import {
  DISCOUNTS,
  MAX_LINE_QUANTITY,
  computePricing,
} from "@/lib/pricing";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]" aria-hidden="true">
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-100" />
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}

export function CartView() {
  const hydrated = useStoreHydrated();
  const cart = useDemoStore((state) => state.cart);
  const products = useDemoStore((state) => state.products);
  const setCartQuantity = useDemoStore((state) => state.setCartQuantity);
  const removeFromCart = useDemoStore((state) => state.removeFromCart);
  const applyDiscount = useDemoStore((state) => state.applyDiscount);
  const removeDiscount = useDemoStore((state) => state.removeDiscount);
  const { toast } = useToast();
  const [code, setCode] = useState("");

  if (!hydrated) return <CartSkeleton />;

  const pricing = computePricing(cart.items, products, cart.discountCode, "standard");

  if (pricing.lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <ShoppingCart size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
          Your cart is empty
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Nothing in here yet. Browse the line card, add a few components, and your demo cart will be
          saved in this browser.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/shop" variant="secondary">
            Browse the shop
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/categories/circuit-protection" variant="outline">
            Shop circuit protection
          </ButtonLink>
        </div>
      </div>
    );
  }

  const handleApplyDiscount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = applyDiscount(code);
    if (result.ok) {
      toast({ title: "Promo code applied", description: result.message, variant: "success" });
      setCode("");
    } else {
      toast({ title: "Promo code not applied", description: result.message, variant: "error" });
    }
  };

  const handleRemoveDiscount = () => {
    removeDiscount();
    setCode("");
    toast({ title: "Promo code removed", variant: "info" });
  };

  const handleRemoveLine = (productId: string, productName: string) => {
    removeFromCart(productId);
    toast({ title: "Removed from cart", description: productName, variant: "info" });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
            {pluralize(pricing.itemCount, "item")} in your cart
          </h2>
          <Link
            href="/shop"
            className="rounded-sm text-xs font-semibold text-navy-800 underline decoration-slate-300 underline-offset-4 hover:decoration-navy-800"
          >
            Continue shopping
          </Link>
        </div>

        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {pricing.lines.map((line) => {
            const product = products.find((entry) => entry.id === line.productId);
            const maxQuantity = Math.min(
              MAX_LINE_QUANTITY,
              Math.max(1, product?.stock ?? line.quantity),
            );
            const compareAt =
              line.compareAtPriceCents !== null && line.compareAtPriceCents > line.unitPriceCents
                ? line.compareAtPriceCents
                : null;

            return (
              <li key={line.productId} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
                <Link
                  href={`/product/${line.slug}`}
                  className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-24"
                  aria-label={`View ${line.name}`}
                >
                  <Image
                    src={line.image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 96px, 80px"
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
                        {BRAND_MAP[line.brand]?.name ?? line.brand}
                      </p>
                      <p className="mt-1 text-sm font-bold leading-snug text-navy-950">
                        <Link
                          href={`/product/${line.slug}`}
                          className="rounded-sm underline-offset-4 hover:underline"
                        >
                          {line.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        SKU {line.sku} · {formatCurrency(line.unitPriceCents)} each
                        {compareAt !== null ? (
                          <span className="ml-1.5 text-slate-500 line-through">
                            {formatCurrency(compareAt)}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(line.productId, line.name)}
                      aria-label={`Remove ${line.name} from cart`}
                      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <QuantityStepper
                        compact
                        value={line.quantity}
                        max={maxQuantity}
                        productName={line.name}
                        onChange={(next) => {
                          const result = setCartQuantity(line.productId, next);
                          if (!result.ok) {
                            toast({ title: "Could not update quantity", description: result.message, variant: "error" });
                          } else if (result.message) {
                            toast({ title: "Cart updated", description: result.message, variant: "info" });
                          }
                        }}
                      />
                      {line.quantity >= maxQuantity ? (
                        <p className="mt-1.5 text-[11px] font-semibold text-amber-700">
                          {product && product.stock > 0 && product.stock < MAX_LINE_QUANTITY
                            ? `Only ${maxQuantity} available in demo stock.`
                            : `Limit of ${MAX_LINE_QUANTITY} per line reached.`}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-navy-950">
                        {formatCurrency(line.lineTotalCents)}
                      </p>
                      {compareAt !== null ? (
                        <p className="text-[11px] text-emerald-700">
                          Save {formatCurrency((compareAt - line.unitPriceCents) * line.quantity)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <form
          noValidate
          onSubmit={handleApplyDiscount}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <label htmlFor="discount-code" className="field-label">
            <Tag size={14} className="text-amber-600" aria-hidden="true" />
            Promo code
          </label>
          <div className="mt-2 flex gap-2">
            <Input
              id="discount-code"
              name="discount-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="e.g. VOLT10"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-describedby="discount-hint"
              className="uppercase placeholder:normal-case"
            />
            <Button type="submit" variant="secondary" className="shrink-0">
              Apply
            </Button>
          </div>

          {pricing.discountCode ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Check size={14} aria-hidden="true" />
                {DISCOUNTS[pricing.discountCode].label} applied
              </span>
              <button
                type="button"
                onClick={handleRemoveDiscount}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-bold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                <X size={13} aria-hidden="true" />
                Remove
              </button>
            </div>
          ) : null}

          {pricing.discountNotAppliedReason ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
              <CircleAlert size={14} className="mt-px shrink-0" aria-hidden="true" />
              <span>{pricing.discountNotAppliedReason}</span>
            </p>
          ) : null}

          <p id="discount-hint" className="mt-3 text-xs leading-relaxed text-slate-500">
            One code per order. Try <strong className="font-semibold text-navy-900">VOLT10</strong>{" "}
            (10% off), <strong className="font-semibold text-navy-900">POWER25</strong> ($25 off $200+)
            or <strong className="font-semibold text-navy-900">FREESHIP</strong> (free standard
            shipping).
          </p>
        </form>
      </div>

      <aside className="lg:sticky lg:top-[122px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
            Order summary
          </h2>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-600">
                Merchandise ({pluralize(pricing.itemCount, "item")})
              </dt>
              <dd className="font-semibold text-navy-950">
                {formatCurrency(pricing.merchandiseSubtotalCents)}
              </dd>
            </div>
            {pricing.discountCents > 0 ? (
              <div className="flex items-baseline justify-between gap-3 text-emerald-700">
                <dt>Discount ({pricing.discountCode})</dt>
                <dd className="font-semibold">−{formatCurrency(pricing.discountCents)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-600">Standard shipping (estimate)</dt>
              <dd className="font-semibold text-navy-950">
                {pricing.shippingCents === 0 ? "Free" : formatCurrency(pricing.shippingCents)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-600">Estimated tax (8.25%)</dt>
              <dd className="font-semibold text-navy-950">{formatCurrency(pricing.taxCents)}</dd>
            </div>
          </dl>

          {!pricing.freeStandardShippingUnlocked ? (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-navy-50 px-3.5 py-3 text-xs leading-relaxed text-navy-800">
              <Truck size={15} className="mt-0.5 shrink-0 text-navy-600" aria-hidden="true" />
              <span>
                Add <strong className="font-bold">{formatCurrency(pricing.amountToFreeStandardShippingCents)}</strong>{" "}
                more to unlock free standard shipping on orders over $250 after discounts.
              </span>
            </p>
          ) : (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs leading-relaxed text-emerald-800">
              <Truck size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>Free standard shipping unlocked for this order.</span>
            </p>
          )}

          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-4">
            <span className="font-display text-base font-bold text-navy-950">Estimated total</span>
            <span className="font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
              {formatCurrency(pricing.totalCents)}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Includes 8.25% demo sales tax and standard shipping. Choose express shipping and review
            everything again at checkout.
          </p>

          <ButtonLink href="/checkout" variant="secondary" size="lg" className="mt-5 w-full">
            Proceed to checkout
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/shop" variant="ghost" className="mt-1.5 w-full">
            Continue shopping
          </ButtonLink>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              Demo checkout — no payment details are collected, no payment is taken and no order is
              fulfilled.
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
