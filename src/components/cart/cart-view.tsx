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
import { DISCOUNTS, MAX_LINE_QUANTITY, computePricing } from "@/lib/pricing";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]" aria-hidden="true">
      <div>
        <div className="h-10 w-56 animate-pulse bg-slate-200" />
        <div className="mt-4 space-y-5 border-t-2 border-slate-200 pt-5">
          <div className="h-28 animate-pulse bg-slate-200" />
          <div className="h-28 animate-pulse bg-slate-200" />
        </div>
        <div className="mt-8 h-48 animate-pulse bg-slate-100" />
      </div>
      <div className="h-[430px] animate-pulse bg-slate-200" />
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
      <div className="relative mx-auto max-w-2xl border border-slate-300 bg-white p-7 sm:p-10">
        <div className="absolute left-0 top-0 h-[3px] w-28 bg-amber-500" aria-hidden="true" />
        <div className="flex items-start gap-5">
          <span className="hidden size-16 shrink-0 items-center justify-center border border-slate-300 bg-canvas text-navy-800 sm:flex">
            <ShoppingCart size={28} aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
              Cart / empty
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
              Your cart is empty
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Nothing in here yet. Browse the line card, add a few components, and your demo cart will
              be saved in this browser.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="/shop">
                Browse the shop
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/categories/circuit-protection" variant="outline">
                Shop circuit protection
              </ButtonLink>
            </div>
          </div>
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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-12">
      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Line items
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold tracking-[-0.025em] text-navy-950">
              {pluralize(pricing.itemCount, "item")} in your cart
            </h2>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-navy-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-amber-600"
          >
            Continue shopping
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-5 hidden border-y-2 border-navy-950 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 sm:flex">
          <span className="flex-1">Component</span>
          <span className="w-[150px] text-center">Quantity</span>
          <span className="w-24 text-right">Line total</span>
        </div>

        <ul className="divide-y divide-slate-200 border-b border-slate-200 sm:border-t-0">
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
              <li key={line.productId} className="grid gap-4 py-5 sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-5">
                <Link
                  href={`/product/${line.slug}`}
                  className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden border border-slate-300 bg-slate-100 transition hover:border-navy-950 sm:w-[88px]"
                  aria-label={`View ${line.name}`}
                >
                  <Image
                    src={line.image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 88px, 80px"
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-amber-700">
                        {BRAND_MAP[line.brand]?.name ?? line.brand}
                      </p>
                      <p className="mt-1.5 text-[15px] font-bold leading-snug text-navy-950">
                        <Link
                          href={`/product/${line.slug}`}
                          className="rounded-sm underline-offset-4 hover:underline"
                        >
                          {line.name}
                        </Link>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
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
                      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center border border-slate-300 text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                    <div className="sm:w-[150px]">
                      <QuantityStepper
                        compact
                        value={line.quantity}
                        max={maxQuantity}
                        productName={line.name}
                        onChange={(next) => {
                          const result = setCartQuantity(line.productId, next);
                          if (!result.ok) {
                            toast({
                              title: "Could not update quantity",
                              description: result.message,
                              variant: "error",
                            });
                          } else if (result.message) {
                            toast({
                              title: "Cart updated",
                              description: result.message,
                              variant: "info",
                            });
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
                    <div className="text-right sm:w-24">
                      <p className="text-[15px] font-extrabold tracking-[-0.01em] text-navy-950">
                        {formatCurrency(line.lineTotalCents)}
                      </p>
                      {compareAt !== null ? (
                        <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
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
          className="mt-9 border-l-[3px] border-amber-500 bg-canvas p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="discount-code" className="field-label">
              <Tag size={14} className="text-amber-700" aria-hidden="true" />
              Promo code
            </label>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              One code per order
            </span>
          </div>
          <div className="mt-2.5 flex gap-2">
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
            <Button type="submit" variant="secondary" className="shrink-0 rounded-[3px]">
              Apply
            </Button>
          </div>

          {pricing.discountCode ? (
            <div className="mt-3 flex items-center justify-between gap-3 border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
              <span className="inline-flex items-center gap-2 font-bold">
                <Check size={14} aria-hidden="true" />
                {DISCOUNTS[pricing.discountCode].label} applied
              </span>
              <button
                type="button"
                onClick={handleRemoveDiscount}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-bold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <X size={13} aria-hidden="true" />
                Remove
              </button>
            </div>
          ) : null}

          {pricing.discountNotAppliedReason ? (
            <p className="mt-3 flex items-start gap-2 border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
              <CircleAlert size={14} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
              <span>{pricing.discountNotAppliedReason}</span>
            </p>
          ) : null}

          <p id="discount-hint" className="mt-3 text-xs leading-relaxed text-slate-600">
            One code per order. Try <strong className="font-bold text-navy-900">VOLT10</strong> (10%
            off), <strong className="font-bold text-navy-900">POWER25</strong> ($25 off $200+) or{" "}
            <strong className="font-bold text-navy-900">FREESHIP</strong> (free standard shipping).
          </p>
        </form>
      </div>

      <aside className="lg:sticky lg:top-[122px]">
        <div className="relative border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white shadow-[8px_8px_0_0_#d5d0c2] sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-white">
              Order summary
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Est. / standard
            </span>
          </div>

          <dl className="mt-5 space-y-3 border-t border-white/15 pt-4 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-300">
                Merchandise ({pluralize(pricing.itemCount, "item")})
              </dt>
              <dd className="font-semibold text-white">
                {formatCurrency(pricing.merchandiseSubtotalCents)}
              </dd>
            </div>
            {pricing.discountCents > 0 ? (
              <div className="flex items-baseline justify-between gap-3 text-emerald-300">
                <dt>Discount ({pricing.discountCode})</dt>
                <dd className="font-semibold">−{formatCurrency(pricing.discountCents)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-300">Standard shipping (estimate)</dt>
              <dd className="font-semibold text-white">
                {pricing.shippingCents === 0 ? "Free" : formatCurrency(pricing.shippingCents)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-300">Estimated tax (8.25%)</dt>
              <dd className="font-semibold text-white">{formatCurrency(pricing.taxCents)}</dd>
            </div>
          </dl>

          {!pricing.freeStandardShippingUnlocked ? (
            <p className="mt-4 flex items-start gap-2 border border-white/15 bg-white/[0.06] px-3.5 py-3 text-xs leading-relaxed text-slate-200">
              <Truck size={15} className="mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>
                Add{" "}
                <strong className="font-bold text-white">
                  {formatCurrency(pricing.amountToFreeStandardShippingCents)}
                </strong>{" "}
                more to unlock free standard shipping on orders over $250 after discounts.
              </span>
            </p>
          ) : (
            <p className="mt-4 flex items-start gap-2 border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-3 text-xs leading-relaxed text-emerald-200">
              <Truck size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>Free standard shipping unlocked for this order.</span>
            </p>
          )}

          <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
            <span className="pb-1 font-display text-base font-bold text-white">Estimated total</span>
            <span className="type-condensed text-[2.6rem] leading-none text-white">
              {formatCurrency(pricing.totalCents)}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Includes 8.25% demo sales tax and standard shipping. Choose express shipping and review
            everything again at checkout.
          </p>

          <ButtonLink href="/checkout" size="lg" className="mt-5 w-full rounded-[3px]">
            Proceed to checkout
            <ArrowRight size={16} aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/shop" variant="outline-light" className="mt-2 w-full rounded-[3px]">
            Continue shopping
          </ButtonLink>

          <div className="mt-5 flex items-start gap-2.5 border-t border-white/15 pt-4 text-xs leading-relaxed text-slate-300">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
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
