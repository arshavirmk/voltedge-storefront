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
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-5 space-y-4 rounded-[26px] border border-line bg-white p-4">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        </div>
        <div className="mt-8 h-44 animate-pulse rounded-[24px] bg-slate-100" />
      </div>
      <div className="h-[430px] animate-pulse rounded-[28px] bg-slate-200" />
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
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[28px] border border-line bg-white p-7 shadow-[0_28px_65px_-45px_rgba(14,34,56,0.45)] sm:p-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
          aria-hidden="true"
        />
        <div className="relative flex items-start gap-5">
          <span className="hidden size-16 shrink-0 items-center justify-center rounded-[22px] bg-mist text-volt-deep sm:flex">
            <ShoppingCart size={28} aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-volt-deep">Cart / empty</p>
            <h2 className="type-condensed mt-2 text-3xl leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_378px] lg:items-start lg:gap-10 xl:gap-12">
      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-slate-500">
              Line items
            </p>
            <h2 className="type-condensed mt-1.5 text-[clamp(1.6rem,2.6vw,2.1rem)] leading-none tracking-[-0.03em] text-ink">
              {pluralize(pricing.itemCount, "item")} in your cart
            </h2>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-ink underline decoration-line decoration-2 underline-offset-4 transition hover:decoration-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Continue shopping
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-5 hidden px-4 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:flex">
          <span className="flex-1">Component</span>
          <span className="w-[150px] text-center">Quantity</span>
          <span className="w-24 text-right">Line total</span>
        </div>

        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-[26px] border border-line bg-white p-2 shadow-[0_24px_55px_-48px_rgba(14,34,56,0.45)] sm:p-3">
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
              <li
                key={line.productId}
                className="grid gap-4 p-3 sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-5 sm:p-4"
              >
                <Link
                  href={`/product/${line.slug}`}
                  className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-[16px] bg-mist transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt sm:w-[92px]"
                  aria-label={`View ${line.name}`}
                >
                  <Image
                    src={line.image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 92px, 80px"
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-volt-deep">
                        {BRAND_MAP[line.brand]?.name ?? line.brand}
                      </p>
                      <p className="mt-1.5 text-[15px] font-semibold leading-snug text-ink">
                        <Link
                          href={`/product/${line.slug}`}
                          className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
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
                      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-mist text-slate-500 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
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
                        <p className="mt-1.5 text-[11px] font-medium text-volt-deep">
                          {product && product.stock > 0 && product.stock < MAX_LINE_QUANTITY
                            ? `Only ${maxQuantity} available in demo stock.`
                            : `Limit of ${MAX_LINE_QUANTITY} per line reached.`}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-right sm:w-24">
                      <p className="text-[16px] font-semibold tracking-[-0.01em] text-ink">
                        {formatCurrency(line.lineTotalCents)}
                      </p>
                      {compareAt !== null ? (
                        <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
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
          className="mt-8 rounded-[24px] border border-line bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="discount-code" className="field-label">
              <Tag size={14} className="text-volt-deep" aria-hidden="true" />
              Promo code
            </label>
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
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
            <Button type="submit" variant="secondary" className="shrink-0">
              Apply
            </Button>
          </div>

          {pricing.discountCode ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Check size={14} aria-hidden="true" />
                {DISCOUNTS[pricing.discountCode].label} applied
              </span>
              <button
                type="button"
                onClick={handleRemoveDiscount}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
              >
                <X size={13} aria-hidden="true" />
                Remove
              </button>
            </div>
          ) : null}

          {pricing.discountNotAppliedReason ? (
            <p className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
              <CircleAlert size={14} className="mt-px shrink-0 text-volt-deep" aria-hidden="true" />
              <span>{pricing.discountNotAppliedReason}</span>
            </p>
          ) : null}

          <p id="discount-hint" className="mt-3 text-xs leading-relaxed text-slate-600">
            One code per order. Try <strong className="font-semibold text-ink">VOLT10</strong> (10%
            off), <strong className="font-semibold text-ink">POWER25</strong> ($25 off $200+) or{" "}
            <strong className="font-semibold text-ink">FREESHIP</strong> (free standard shipping).
          </p>
        </form>
      </div>

      <aside className="lg:sticky lg:top-[112px]">
        <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white shadow-[0_30px_70px_-38px_rgba(14,34,56,0.75)] sm:p-6">
          <div
            className="blueprint-grid pointer-events-none absolute inset-0 opacity-40"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.5),transparent_68%)]"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-white">
                Order summary
              </h2>
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                Est. / standard
              </span>
            </div>

            <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">
                  Merchandise ({pluralize(pricing.itemCount, "item")})
                </dt>
                <dd className="font-medium text-white">
                  {formatCurrency(pricing.merchandiseSubtotalCents)}
                </dd>
              </div>
              {pricing.discountCents > 0 ? (
                <div className="flex items-baseline justify-between gap-3 text-emerald-300">
                  <dt>Discount ({pricing.discountCode})</dt>
                  <dd className="font-medium">−{formatCurrency(pricing.discountCents)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Standard shipping (estimate)</dt>
                <dd className="font-medium text-white">
                  {pricing.shippingCents === 0 ? "Free" : formatCurrency(pricing.shippingCents)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-300">Estimated tax (8.25%)</dt>
                <dd className="font-medium text-white">{formatCurrency(pricing.taxCents)}</dd>
              </div>
            </dl>

            {!pricing.freeStandardShippingUnlocked ? (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-xs leading-relaxed text-slate-200">
                <Truck size={15} className="mt-0.5 shrink-0 text-aqua" aria-hidden="true" />
                <span>
                  Add{" "}
                  <strong className="font-semibold text-white">
                    {formatCurrency(pricing.amountToFreeStandardShippingCents)}
                  </strong>{" "}
                  more to unlock free standard shipping on orders over $250 after discounts.
                </span>
              </p>
            ) : (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-3 text-xs leading-relaxed text-emerald-200">
                <Truck size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>Free standard shipping unlocked for this order.</span>
              </p>
            )}

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-4">
              <span className="pb-1 font-display text-base font-semibold text-white">Estimated total</span>
              <span className="type-condensed text-[2.6rem] leading-none text-white">
                {formatCurrency(pricing.totalCents)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Includes 8.25% demo sales tax and standard shipping. Choose express shipping and review
              everything again at checkout.
            </p>

            <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">
              Proceed to checkout
              <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline-light" className="mt-2.5 w-full">
              Continue shopping
            </ButtonLink>

            <div className="mt-5 flex items-start gap-2.5 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-300">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-aqua" aria-hidden="true" />
              <span>
                Demo checkout — no payment details are collected, no payment is taken and no order is
                fulfilled.
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
