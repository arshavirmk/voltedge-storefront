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
    <div className="bg-canvas pb-16 pt-8" aria-hidden="true">
      <div className="container-page">
        <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full animate-pulse rounded-[2px] bg-slate-200" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="aspect-[4/5] w-20 animate-pulse rounded-[2px] bg-slate-200" />
              ))}
            </div>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
            <div className="h-12 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
            <div className="h-12 w-40 animate-pulse rounded bg-slate-200" />
            <div className="h-20 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-44 w-full animate-pulse rounded-[3px] bg-slate-200" />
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
      <section className="bg-canvas py-20 sm:py-24">
        <div className="container-page">
          <div className="relative mx-auto max-w-xl border border-slate-300 bg-white p-8 sm:p-10">
            <div className="absolute left-0 top-0 h-[3px] w-24 bg-amber-500" aria-hidden="true" />
            <span className="flex size-12 items-center justify-center border border-slate-300 text-navy-700">
              <PackageSearch size={24} aria-hidden="true" />
            </span>
            <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
              Circuit not found
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
              This product isn’t in your local catalog
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              It may have been removed in the admin demo, or the link is out of date. Reset the demo data
              to restore the original catalog, or keep browsing the rest of the line card.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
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
      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas pb-14 pt-5 sm:pt-7 lg:pb-20">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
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
                <div className="relative border border-navy-950 bg-white p-2 shadow-[10px_10px_0_0_#d5d0c2] sm:p-2.5">
                  <div className="busbar-draw delay-1 absolute left-0 top-0 z-10 h-full w-[5px] bg-amber-500" aria-hidden="true" />
                  <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
                    <Image
                      key={mainImage.src}
                      src={mainImage.src}
                      alt={mainImage.alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="gallery-swap object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap gap-1.5 p-3 sm:p-4">
                      {onSale ? <Badge tone="sale">Sale</Badge> : null}
                      {product.isNew ? <Badge tone="new">New</Badge> : null}
                      {product.isBestSeller ? <Badge tone="best">Best seller</Badge> : null}
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-navy-950/90 via-navy-950/25 to-transparent p-4 pt-16 text-white sm:p-5">
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                          {String(safeImageIndex + 1).padStart(2, "0")} / {String(product.images.length).padStart(2, "0")}
                        </p>
                        <p className="mt-1 font-display text-[15px] font-bold tracking-[-0.01em] text-white">
                          {mainImage.label}
                        </p>
                      </div>
                      <span className="hidden rounded-[2px] bg-white px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-navy-950 sm:inline">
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
                            "relative aspect-[4/5] w-[68px] cursor-pointer overflow-hidden border bg-slate-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:w-[76px]",
                            selected
                              ? "border-navy-950 ring-2 ring-amber-500 ring-offset-2 ring-offset-canvas"
                              : "border-slate-300 opacity-80 hover:border-navy-950 hover:opacity-100",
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
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em]">
                <Link
                  href={`/shop?brand=${product.brand}`}
                  className="rounded-sm text-amber-700 underline-offset-4 hover:underline"
                >
                  {brand?.name ?? product.brand}
                </Link>
                <span className="size-1 bg-slate-400" aria-hidden="true" />
                <Link
                  href={`/categories/${category.slug}`}
                  className="rounded-sm text-slate-600 underline-offset-4 hover:text-navy-950 hover:underline"
                >
                  {category.name}
                </Link>
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.15rem,4.2vw,3.35rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.025em] text-navy-950">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Rating value={product.rating} count={product.reviewCount} size={15} />
                <a
                  href="#reviews"
                  className="rounded-sm text-xs font-bold text-navy-800 underline decoration-slate-300 underline-offset-4 transition hover:decoration-amber-600"
                >
                  Read demo reviews
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-2 border-y border-navy-950/15 py-5">
                <span className="type-condensed text-[3.1rem] leading-none text-navy-950">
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
                <p className="w-full text-[11.5px] leading-relaxed text-slate-600">
                  USD. Demo pricing — no real payment is collected.
                </p>
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-slate-700">{product.shortDescription}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Badge tone={stockTone[stockStatus]}>{getStockLabel(product.stock)}</Badge>
                {!soldOut ? (
                  <span className="text-xs text-slate-600">
                    Demo inventory: {product.stock} {product.stock === 1 ? "unit" : "units"}
                  </span>
                ) : null}
                <span className="hidden text-xs text-slate-400 sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-600">
                  SKU: <span className="font-mono font-semibold text-navy-950">{product.sku}</span>
                </span>
              </div>

              <div className="relative mt-6 border-t-[3px] border-amber-500 bg-navy-950 p-5 text-white sm:p-6">
                {soldOut ? (
                  <div>
                    <p className="font-display text-lg font-bold text-white">This item is out of stock.</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                      It may return after a stock update in the admin demo or a demo reset. In the
                      meantime, browse related products below.
                    </p>
                    <ButtonLink
                      href={`/categories/${category.slug}`}
                      variant="light"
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
                        className="min-w-[190px] flex-1 rounded-[3px]"
                      >
                        <ShoppingCart size={17} aria-hidden="true" />
                        Add to cart · {formatCurrency(product.priceCents * effectiveQuantity)}
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="outline-light"
                      onClick={handleBuyNow}
                      className="mt-2.5 w-full rounded-[3px]"
                    >
                      <Zap size={16} aria-hidden="true" />
                      Buy it now — demo checkout
                    </Button>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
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
                <li className="flex items-start gap-2">
                  <Truck size={16} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
                  <span>Free standard shipping on orders over $250 after discounts</span>
                </li>
                <li className="flex items-start gap-2">
                  <RotateCcw size={16} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
                  <span>30-day demo returns on unused items</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck size={16} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
                  <span>Spec-first listing with clearly labelled demo data</span>
                </li>
                <li className="flex items-start gap-2">
                  <MessageCircle size={16} className="mt-px shrink-0 text-amber-700" aria-hidden="true" />
                  <span>Spec questions? support@voltedge.example (demo)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7" data-reveal>
            <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
              <span className="text-amber-700">01</span>
              <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
              Product overview
            </p>
            <h2 className="type-condensed mt-4 text-[clamp(2.6rem,4.8vw,4.2rem)] uppercase leading-[0.9] text-navy-950">
              Engineered
              <br />
              for the job.
            </h2>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-700">{product.description}</p>

            <h3 className="mt-9 font-display text-[15px] font-extrabold uppercase tracking-[0.04em] text-navy-950">
              Key features
            </h3>
            <ul className="mt-3 grid gap-x-6 gap-y-0 border-t border-slate-200 sm:grid-cols-2">
              {product.features.map((feature, index) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 border-b border-slate-200 py-3 text-sm leading-relaxed text-slate-700"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center bg-amber-500 text-navy-950">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="mr-1.5 font-mono text-[10px] font-bold text-slate-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            {product.tags.length > 0 ? (
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-bold text-slate-600">Related searches:</span>
                {product.tags.slice(0, 6).map((tag) => (
                  <Link
                    key={tag}
                    href={`/shop?q=${encodeURIComponent(tag)}`}
                    className="rounded-[2px] border border-slate-300 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-navy-800 transition hover:border-navy-950 hover:bg-navy-950 hover:text-white"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex items-start gap-3 border-l-[3px] border-amber-500 bg-canvas p-4">
              <CircleAlert size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
              <p className="text-[13px] leading-relaxed text-navy-900">
                <span className="font-bold">Compatibility check:</span> This is a fictional catalog with
                representative specs and stock photography. Formats can differ by region — for example BS
                1363 sockets, E26 lamps or IEC-rated components. Confirm voltage, plug type, frequency
                and local code requirements before specifying real equipment.
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5" data-reveal>
            <div className="lg:sticky lg:top-[112px]">
              <div className="border border-slate-300 bg-white">
                <div className="flex items-center justify-between gap-3 border-b-2 border-navy-950 px-5 py-4">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
                      Spec sheet
                    </p>
                    <h2 className="mt-1 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                      Specifications
                    </h2>
                  </div>
                  <span className="font-mono text-[10.5px] font-semibold text-slate-500">
                    {product.specs.length} fields
                  </span>
                </div>
                <div className="px-5 py-1.5">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Specifications for {product.name}</caption>
                    <tbody>
                      {product.specs.map((spec) => (
                        <tr key={spec.label} className="border-b border-slate-200 last:border-b-0">
                          <th
                            scope="row"
                            className="w-[42%] py-3 pr-3 text-left align-top text-[12.5px] font-medium text-slate-600"
                          >
                            {spec.label}
                          </th>
                          <td className="py-3 align-top text-[13px] font-semibold text-navy-950">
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

      <section id="reviews" className="scroll-mt-28 border-y border-slate-200 bg-canvas py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
            <div className="max-w-2xl">
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
                <span className="text-amber-700">02</span>
                <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
                Customer feedback
              </p>
              <h2 className="type-condensed mt-4 text-[clamp(2.6rem,4.8vw,4.2rem)] uppercase leading-[0.9] text-navy-950">
                Demo reviews
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Ratings and reviews below are seeded demo content written for this portfolio project — not
                real customer feedback. They are intentionally excluded from product structured data.
              </p>
            </div>
            <div className="border border-slate-300 bg-white px-5 py-4 lg:min-w-[270px]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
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
                className="flex flex-col border-t-2 border-navy-950 bg-white p-5"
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
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    R{String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-bold leading-snug tracking-[-0.015em] text-navy-950">
                  {review.title}
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-600">{review.body}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-3.5">
                  <div>
                    <p className="text-xs font-bold text-navy-950">{review.author}</p>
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
                <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
                  <span className="text-amber-700">03</span>
                  <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
                  Keep building
                </p>
                <h2 className="type-condensed mt-4 text-[clamp(2.6rem,4.8vw,4.2rem)] uppercase leading-[0.9] text-navy-950">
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
