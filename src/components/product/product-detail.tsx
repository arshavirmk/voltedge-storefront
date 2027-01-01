"use client";

import {
  ArrowRight,
  Check,
  CircleAlert,
  MessageCircle,
  PackageSearch,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { ProductCard } from "@/components/product/product-card";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button, ButtonLink } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { ResetDemoButton } from "@/components/ui/reset-demo-button";
import { BRAND_MAP } from "@/data/brands";
import { CATEGORY_MAP } from "@/data/categories";
import { getPrimaryImage, getRelatedProducts, getStockLabel, getStockStatus, isOnSale } from "@/lib/catalog";
import { discountPercent, formatCurrency, formatDate } from "@/lib/format";
import { MAX_LINE_QUANTITY } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useDemoStore, useStoreHydrated } from "@/store/use-demo-store";
import type { Product } from "@/types";

function ProductDetailSkeleton() {
  return (
    <div className="bg-mist pb-16 pt-8" aria-hidden="true">
      <div className="container-page">
        <div className="h-4 w-64 animate-pulse rounded-full bg-slate-200" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full animate-pulse rounded-[26px] bg-slate-200" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="aspect-[4/5] w-20 animate-pulse rounded-[14px] bg-slate-200" />
              ))}
            </div>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-40 animate-pulse rounded-full bg-slate-200" />
            <div className="h-12 w-4/5 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-5 w-48 animate-pulse rounded-full bg-slate-100" />
            <div className="h-12 w-40 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-44 w-full animate-pulse rounded-[24px] bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

const stockTone: Record<"in_stock" | "low_stock" | "out_of_stock", BadgeTone> = {
  in_stock: "success",
  low_stock: "warning",
  out_of_stock: "danger",
};

export function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const products = useDemoStore((state) => state.products);
  const addToCart = useDemoStore((state) => state.addToCart);
  const { toast } = useToast();

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const product: Product | undefined = products.find((entry) => entry.slug === slug);

  if (!product) {
    if (!hydrated) return <ProductDetailSkeleton />;
    return (
      <section className="bg-mist py-20 sm:py-24">
        <div className="container-page">
          <div className="relative mx-auto max-w-xl overflow-hidden rounded-[28px] border border-line bg-white p-8 shadow-[0_28px_65px_-42px_rgba(14,34,56,0.45)] sm:p-10">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_68%)]"
              aria-hidden="true"
            />
            <span className="relative flex size-12 items-center justify-center rounded-2xl bg-mist text-volt-deep">
              <PackageSearch size={24} aria-hidden="true" />
            </span>
            <p className="eyebrow relative mt-6 text-volt-deep">Circuit not found</p>
            <h1 className="relative mt-2.5 font-display text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
              This product isn&rsquo;t in your local catalog
            </h1>
            <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
              It may have been removed in the admin demo, or the link is out of date. Reset the demo data
              to restore the original catalog, or keep browsing the rest of the line card.
            </p>
            <div className="relative mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="/shop">
                Browse the shop
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <ResetDemoButton />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const safeImageIndex = Math.min(activeImage, Math.max(0, product.images.length - 1));
  const mainImage = product.images[safeImageIndex] ?? {
    src: getPrimaryImage(product),
    alt: product.name,
    label: "Product view",
  };
  const category = CATEGORY_MAP[product.category];
  const brand = BRAND_MAP[product.brand];
  const onSale = isOnSale(product);
  const savingsCents =
    onSale && product.compareAtPriceCents !== null ? product.compareAtPriceCents - product.priceCents : 0;
  const percentOff = discountPercent(product.priceCents, product.compareAtPriceCents);
  const soldOut = product.stock <= 0;
  const stockStatus = getStockStatus(product.stock);
  const lowStock = stockStatus === "low_stock";
  const maxQuantity = Math.min(MAX_LINE_QUANTITY, Math.max(1, product.stock));
  const effectiveQuantity = Math.min(quantity, maxQuantity);
  const related = getRelatedProducts(product, products, 4);
  const reviewLabel = product.reviewCount === 1 ? "review" : "reviews";

  const handleAddToCart = () => {
    const result = addToCart(product.id, effectiveQuantity);
    if (result.ok) {
      toast({
        title: "Added to cart",
        description: `${product.name} — quantity ${effectiveQuantity}`,
        variant: "success",
      });
      setQuantity(1);
    } else {
      toast({ title: "Could not add item", description: result.message, variant: "error" });
    }
  };

  const handleBuyNow = () => {
    const result = addToCart(product.id, effectiveQuantity);
    if (result.ok) {
      toast({
        title: "Added to cart",
        description: "Taking you to the demo checkout…",
        variant: "info",
        duration: 2500,
      });
      router.push("/checkout");
    } else {
      toast({ title: "Could not add item", description: result.message, variant: "error" });
    }
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-mist pb-14 pt-5 sm:pt-7 lg:pb-20">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-28 top-20 size-[440px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.1),transparent_66%)]"
          aria-hidden="true"
        />
        <div className="container-page relative">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: category.shortName, href: `/categories/${category.slug}` },
              { label: product.name },
            ]}
          />

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            <div className="min-w-0 lg:col-span-6">
              <div className="lg:sticky lg:top-[112px]">
                <div className="relative overflow-hidden rounded-[30px] border border-white/80 bg-white p-2.5 shadow-[0_32px_75px_-42px_rgba(14,34,56,0.5)] sm:p-3">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-slate-100">
                    <Image
                      key={mainImage.src}
                      src={mainImage.src}
                      alt={mainImage.alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="gallery-swap object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap gap-1.5 p-4">
                      {onSale ? <Badge tone="sale">Sale</Badge> : null}
                      {product.isNew ? <Badge tone="new">New</Badge> : null}
                      {product.isBestSeller ? <Badge tone="best">Best seller</Badge> : null}
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent p-4 pt-20 text-white sm:p-5">
                      <div>
                        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-aqua">
                          {String(safeImageIndex + 1).padStart(2, "0")} / {String(product.images.length).padStart(2, "0")}
                        </p>
                        <p className="mt-1.5 font-display text-[15px] font-semibold tracking-[-0.01em] text-white">
                          {mainImage.label}
                        </p>
                      </div>
                      <span className="hidden rounded-full bg-white/95 px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-ink backdrop-blur sm:inline">
                        {product.sku}
                      </span>
                    </div>
                  </div>
                </div>

                {product.images.length > 1 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {product.images.map((image, index) => {
                      const selected = index === safeImageIndex;
                      return (
                        <button
                          key={`${image.src}-${index}`}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          aria-label={`Show image ${index + 1}: ${image.label}`}
                          aria-pressed={selected}
                          className={cn(
                            "relative aspect-[4/5] w-[68px] cursor-pointer overflow-hidden rounded-[14px] border-2 bg-slate-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt sm:w-[76px]",
                            selected
                              ? "border-volt ring-2 ring-volt/25 ring-offset-2 ring-offset-mist"
                              : "border-white opacity-80 shadow-sm hover:border-volt/40 hover:opacity-100",
                          )}
                        >
                          <Image
                            src={image.src}
                            alt=""
                            fill
                            sizes="76px"
                            className="object-cover"
                          />
                        </button>
                      );
                    })}
                    <p className="max-w-[15rem] text-xs leading-relaxed text-slate-600">
                      Image {safeImageIndex + 1} of {product.images.length}. Representative stock
                      photography — this is a fictional product.
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 text-xs leading-relaxed text-slate-600">
                    {mainImage.label} · Representative stock photography — this is a fictional product.
                  </p>
                )}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.11em]">
                <Link
                  href={`/shop?brand=${product.brand}`}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-volt-deep transition hover:border-volt/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                >
                  {brand?.name ?? product.brand}
                </Link>
                <Link
                  href={`/categories/${category.slug}`}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-slate-600 transition hover:border-ink/20 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                >
                  {category.name}
                </Link>
              </div>

              <h1 className="type-condensed mt-4 text-[clamp(2.2rem,4.2vw,3.5rem)] leading-[1] tracking-[-0.04em] text-ink">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Rating value={product.rating} count={product.reviewCount} size={15} />
                <a
                  href="#reviews"
                  className="rounded-sm text-xs font-semibold text-ink underline decoration-line decoration-2 underline-offset-4 transition hover:decoration-volt"
                >
                  Read demo reviews
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-2 border-y border-ink/10 py-5">
                <span className="type-condensed text-[3.1rem] leading-none text-ink">
                  {formatCurrency(product.priceCents)}
                </span>
                {onSale && product.compareAtPriceCents !== null ? (
                  <span className="pb-1 text-base font-medium text-slate-500 line-through">
                    <span className="sr-only">Original price </span>
                    {formatCurrency(product.compareAtPriceCents)}
                  </span>
                ) : null}
                {savingsCents > 0 && percentOff !== null ? (
                  <Badge tone="sale" className="mb-1.5">
                    Save {formatCurrency(savingsCents)} ({percentOff}%)
                  </Badge>
                ) : null}
                <p className="w-full text-[11.5px] leading-relaxed text-slate-500">
                  USD. Demo pricing — no real payment is collected.
                </p>
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-slate-600">{product.shortDescription}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Badge tone={stockTone[stockStatus]}>{getStockLabel(product.stock)}</Badge>
                {!soldOut ? (
                  <span className="text-xs text-slate-600">
                    Demo inventory: {product.stock} {product.stock === 1 ? "unit" : "units"}
                  </span>
                ) : null}
                <span className="text-xs text-slate-600">
                  SKU: <span className="font-mono font-semibold text-ink">{product.sku}</span>
                </span>
              </div>

              <div className="relative mt-6 overflow-hidden rounded-[24px] border border-line bg-white p-5 shadow-[0_24px_55px_-42px_rgba(14,34,56,0.5)] sm:p-6">
                {soldOut ? (
                  <div>
                    <p className="font-display text-lg font-semibold text-ink">This item is out of stock.</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                      It may return after a stock update in the admin demo or a demo reset. In the
                      meantime, browse related products below.
                    </p>
                    <ButtonLink
                      href={`/categories/${category.slug}`}
                      variant="primary"
                      size="md"
                      className="mt-4"
                    >
                      Browse {category.shortName}
                    </ButtonLink>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <QuantityStepper
                        value={effectiveQuantity}
                        onChange={setQuantity}
                        max={maxQuantity}
                        productName={product.name}
                      />
                      <Button
                        type="button"
                        size="lg"
                        onClick={handleAddToCart}
                        className="min-w-[190px] flex-1"
                      >
                        <ShoppingCart size={17} aria-hidden="true" />
                        Add to cart — {formatCurrency(product.priceCents * effectiveQuantity)}
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBuyNow}
                      className="mt-2.5 w-full"
                    >
                      <Zap size={16} aria-hidden="true" />
                      Buy it now — demo checkout
                    </Button>

                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      {lowStock
                        ? `Only ${product.stock} ${product.stock === 1 ? "unit" : "units"} left in the demo warehouse. `
                        : ""}
                      Up to {maxQuantity} {maxQuantity === 1 ? "unit" : "units"} per line (the demo limit is{" "}
                      {MAX_LINE_QUANTITY}). Stock is validated again at checkout.
                    </p>
                  </>
                )}
              </div>

              <ul className="mt-6 grid gap-x-5 gap-y-3 text-[13px] leading-snug text-slate-600 sm:grid-cols-2">
                <li className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-volt-deep shadow-[0_1px_0_rgba(23,43,70,0.04)]">
                    <Truck size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1">Free standard shipping on orders over $250 after discounts</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-volt-deep shadow-[0_1px_0_rgba(23,43,70,0.04)]">
                    <RotateCcw size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1">30-day demo returns on unused items</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-volt-deep shadow-[0_1px_0_rgba(23,43,70,0.04)]">
                    <ShieldCheck size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1">Spec-first listing with clearly labelled demo data</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-volt-deep shadow-[0_1px_0_rgba(23,43,70,0.04)]">
                    <MessageCircle size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1">Spec questions? support@voltedge.example (demo)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7" data-reveal>
            <p className="eyebrow text-slate-500">
              <span className="text-volt-deep">01</span>
              <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
              Product overview
            </p>
            <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[0.94] tracking-[-0.04em] text-ink">
              Engineered
              <br />
              for the job.
            </h2>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-600">{product.description}</p>

            <h3 className="mt-9 font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Key features
            </h3>
            <ul className="mt-3 grid gap-x-7 border-t border-line sm:grid-cols-2">
              {product.features.map((feature, index) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 border-b border-line py-3.5 text-sm leading-relaxed text-slate-700"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-volt/10 text-volt-deep">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="mr-1.5 font-mono text-[10px] font-semibold text-slate-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            {product.tags.length > 0 ? (
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-slate-600">Related searches:</span>
                {product.tags.slice(0, 6).map((tag) => (
                  <Link
                    key={tag}
                    href={`/shop?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-line bg-canvas px-3 py-1.5 text-[11.5px] font-medium text-slate-700 transition hover:border-volt hover:bg-volt hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex items-start gap-3 rounded-[20px] border border-volt/15 bg-volt/[0.045] p-4 sm:p-5">
              <CircleAlert size={18} className="mt-0.5 shrink-0 text-volt-deep" aria-hidden="true" />
              <p className="text-[13px] leading-relaxed text-slate-700">
                <span className="font-semibold text-ink">Compatibility check:</span> This is a fictional catalog with
                representative specs and stock photography. Formats can differ by region — for example BS
                1363 sockets, E26 lamps or IEC-rated components. Confirm voltage, plug type, frequency
                and local code requirements before specifying real equipment.
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5" data-reveal>
            <div className="lg:sticky lg:top-[112px]">
              <div className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_24px_60px_-45px_rgba(14,34,56,0.5)]">
                <div className="flex items-center justify-between gap-3 border-b border-line bg-mist/70 px-5 py-4">
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-volt-deep">
                      Spec sheet
                    </p>
                    <h2 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                      Specifications
                    </h2>
                  </div>
                  <span className="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[9.5px] font-medium text-slate-500">
                    {product.specs.length} fields
                  </span>
                </div>
                <div className="px-5 py-1">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Specifications for {product.name}</caption>
                    <tbody>
                      {product.specs.map((spec) => (
                        <tr key={spec.label} className="border-b border-line last:border-b-0">
                          <th
                            scope="row"
                            className="w-[42%] py-3.5 pr-3 text-left align-top text-[12px] font-medium text-slate-500"
                          >
                            {spec.label}
                          </th>
                          <td className="py-3.5 align-top text-[13px] font-medium text-ink">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-slate-500">
                Demo specification data. Confirm ratings and dimensions against the manufacturer datasheet
                before purchasing real equipment.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="scroll-mt-28 border-y border-line bg-canvas py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
            <div className="max-w-2xl">
              <p className="eyebrow text-slate-500">
                <span className="text-volt-deep">02</span>
                <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
                Customer feedback
              </p>
              <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[0.94] tracking-[-0.04em] text-ink">
                Demo reviews
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Ratings and reviews below are seeded demo content written for this portfolio project — not
                real customer feedback. They are intentionally excluded from product structured data.
              </p>
            </div>
            <div className="rounded-[20px] border border-line bg-white px-5 py-4 shadow-[0_18px_45px_-38px_rgba(14,34,56,0.5)] lg:min-w-[270px]">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Seeded average
              </p>
              <Rating
                value={product.rating}
                count={product.reviewCount}
                size={18}
                className="mt-2 text-sm"
              />
              <p className="mt-1.5 text-xs text-slate-600">
                Across {product.reviewCount} seeded demo {reviewLabel}
              </p>
            </div>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {product.reviews.map((review, index) => (
              <article
                key={review.id}
                className="flex flex-col rounded-[22px] border border-line bg-white p-5 shadow-[0_20px_48px_-42px_rgba(14,34,56,0.5)]"
                data-reveal
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    role="img"
                    aria-label={`Rated ${review.rating} out of 5`}
                    className="inline-flex gap-0.5"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        strokeWidth={1.5}
                        className={
                          star <= review.rating
                            ? "fill-amber-500 text-amber-500"
                            : "fill-slate-200 text-slate-300"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    R{String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {review.title}
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-600">{review.body}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3.5">
                  <div>
                    <p className="text-xs font-semibold text-ink">{review.author}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{review.role}</p>
                  </div>
                  <Badge tone="neutral">Demo review</Badge>
                </div>
                <p className="mt-2 text-[10.5px] text-slate-500">{formatDate(review.date)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section-pad bg-white">
          <div className="container-page">
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end" data-reveal>
              <div>
                <p className="eyebrow text-slate-500">
                  <span className="text-volt-deep">03</span>
                  <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
                  Keep building
                </p>
                <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[0.94] tracking-[-0.04em] text-ink">
                  More from
                  <br />
                  {category.shortName}.
                </h2>
              </div>
              <div className="lg:pb-1 lg:text-right">
                <Link href={`/categories/${category.slug}`} className="text-link group">
                  View category
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="mt-9 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((entry, index) => (
                <div key={entry.id} data-reveal className={cn(`reveal-delay-${(index % 4) + 1}`)}>
                  <ProductCard product={entry} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
