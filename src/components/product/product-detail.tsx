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
    <div className="bg-white pb-16 pt-8" aria-hidden="true">
      <div className="container-page">
        <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-12">
          <div>
            <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-slate-200" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="aspect-[4/5] w-20 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
            <div className="h-9 w-36 animate-pulse rounded bg-slate-200" />
            <div className="h-20 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-100" />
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
          <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
              <PackageSearch size={26} aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
              This product isn’t in your local catalog
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              It may have been removed in the admin demo, or the link is out of date. Reset the demo data
              to restore the original catalog, or keep browsing the rest of the line card.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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
      <div className="bg-white pb-16 pt-6 sm:pt-8">
        <div className="container-page">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: category.shortName, href: `/categories/${category.slug}` },
              { label: product.name },
            ]}
          />

          <div className="mt-4 flex flex-wrap gap-1.5">
            {onSale ? <Badge tone="sale">Sale</Badge> : null}
            {product.isNew ? <Badge tone="new">New</Badge> : null}
            {product.isBestSeller ? <Badge tone="best">Best seller</Badge> : null}
          </div>

          <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-12">
            <div className="lg:sticky lg:top-[122px] lg:self-start">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
                <Image
                  src={mainImage.src}
                  alt={mainImage.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>

              {product.images.length > 1 ? (
                <div className="mt-3 flex flex-wrap items-center gap-3">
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
                          "relative aspect-[4/5] w-[72px] cursor-pointer overflow-hidden rounded-xl border bg-slate-100 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:w-20",
                          selected
                            ? "border-navy-950 ring-2 ring-navy-950 ring-offset-2 ring-offset-white"
                            : "border-slate-200 hover:border-navy-400",
                        )}
                      >
                        <Image
                          src={image.src}
                          alt=""
                          fill
                          sizes="80px"
                          className={cn("object-cover", !selected && "opacity-85 hover:opacity-100")}
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {mainImage.label} · Image {safeImageIndex + 1} of {product.images.length}. Representative
                stock photography — this is a fictional product.
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <Link
                  href={`/shop?brand=${product.brand}`}
                  className="rounded-sm text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-700 underline-offset-4 hover:underline"
                >
                  {brand?.name ?? product.brand}
                </Link>
                <span className="size-1 rounded-full bg-slate-300" aria-hidden="true" />
                <Link
                  href={`/categories/${category.slug}`}
                  className="rounded-sm text-xs font-semibold text-slate-500 underline-offset-4 hover:text-navy-900 hover:underline"
                >
                  {category.name}
                </Link>
              </div>

              <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.06] tracking-[-0.04em] text-navy-950 sm:text-[2.4rem]">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Rating value={product.rating} count={product.reviewCount} size={15} />
                <a
                  href="#reviews"
                  className="rounded-sm text-xs font-semibold text-navy-800 underline decoration-slate-300 underline-offset-4 transition hover:decoration-navy-800"
                >
                  Read demo reviews
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
                <span className="font-display text-[2rem] font-extrabold leading-none tracking-[-0.035em] text-navy-950">
                  {formatCurrency(product.priceCents)}
                </span>
                {onSale && product.compareAtPriceCents !== null ? (
                  <span className="pb-0.5 text-base font-medium text-slate-500 line-through">
                    <span className="sr-only">Original price </span>
                    {formatCurrency(product.compareAtPriceCents)}
                  </span>
                ) : null}
                {savingsCents > 0 && percentOff !== null ? (
                  <Badge tone="sale" className="mb-0.5">
                    Save {formatCurrency(savingsCents)} ({percentOff}%)
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                USD. Demo pricing — no real payment is collected.
              </p>

              <p className="mt-5 text-[15px] leading-relaxed text-slate-700">{product.shortDescription}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Badge tone={stockTone[stockStatus]}>{getStockLabel(product.stock)}</Badge>
                {!soldOut ? (
                  <span className="text-xs text-slate-500">
                    Demo inventory: {product.stock} {product.stock === 1 ? "unit" : "units"}
                  </span>
                ) : null}
                <span className="hidden text-xs text-slate-400 sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-500">
                  SKU: <span className="font-semibold text-navy-900">{product.sku}</span>
                </span>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                {soldOut ? (
                  <div>
                    <p className="text-sm font-bold text-navy-950">This item is out of stock.</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                      It may return after a stock update in the admin demo or a demo reset. In the
                      meantime, browse related products below.
                    </p>
                    <ButtonLink href={`/categories/${category.slug}`} variant="outline" size="md" className="mt-4">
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
                        Add to cart · {formatCurrency(product.priceCents * effectiveQuantity)}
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

              <ul className="mt-5 grid gap-2.5 text-[13px] leading-snug text-slate-600 sm:grid-cols-2">
                <li className="flex items-start gap-2">
                  <Truck size={16} className="mt-px shrink-0 text-amber-600" aria-hidden="true" />
                  <span>Free standard shipping on orders over $250 after discounts</span>
                </li>
                <li className="flex items-start gap-2">
                  <RotateCcw size={16} className="mt-px shrink-0 text-amber-600" aria-hidden="true" />
                  <span>30-day demo returns on unused items</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck size={16} className="mt-px shrink-0 text-amber-600" aria-hidden="true" />
                  <span>Spec-first listing with clearly labelled demo data</span>
                </li>
                <li className="flex items-start gap-2">
                  <MessageCircle size={16} className="mt-px shrink-0 text-amber-600" aria-hidden="true" />
                  <span>Spec questions? support@voltedge.example (demo)</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 grid gap-10 border-t border-slate-200 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-14">
            <div>
              <p className="eyebrow text-amber-600">Product overview</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-[1.8rem]">
                Engineered for the job.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-700">{product.description}</p>

              <h3 className="mt-8 font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
                Key features
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {product.tags.length > 0 ? (
                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Related searches:</span>
                  {product.tags.slice(0, 6).map((tag) => (
                    <Link
                      key={tag}
                      href={`/shop?q=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-semibold text-navy-800 transition hover:border-navy-300 hover:bg-navy-50"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <CircleAlert size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                <p className="text-[13px] leading-relaxed text-amber-950">
                  <span className="font-bold">Compatibility check:</span> This is a fictional catalog with
                  representative specs and stock photography. Formats can differ by region — for example BS
                  1363 sockets, E26 lamps or IEC-rated components. Confirm voltage, plug type, frequency
                  and local code requirements before specifying real equipment.
                </p>
              </div>
            </div>

            <div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card lg:sticky lg:top-[122px]">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4">
                  <h2 className="font-display text-base font-bold tracking-[-0.02em] text-navy-950">
                    Specifications
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {product.specs.length} fields
                  </span>
                </div>
                <div className="px-5 py-1.5">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Specifications for {product.name}</caption>
                    <tbody>
                      {product.specs.map((spec) => (
                        <tr key={spec.label} className="border-b border-slate-100 last:border-b-0">
                          <th
                            scope="row"
                            className="w-[42%] py-2.5 pr-3 text-left align-top font-medium text-slate-500"
                          >
                            {spec.label}
                          </th>
                          <td className="py-2.5 align-top font-semibold text-navy-950">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section id="reviews" className="scroll-mt-28 border-y border-slate-200 bg-canvas py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-amber-600">Customer feedback</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
                Demo reviews
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Ratings and reviews below are seeded demo content written for this portfolio project — not
                real customer feedback. They are intentionally excluded from product structured data.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <Rating value={product.rating} count={product.reviewCount} size={18} className="text-sm" />
              <p className="mt-1.5 text-xs text-slate-500">
                Average across {product.reviewCount} seeded demo {reviewLabel}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {product.reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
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
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-300"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <Badge tone="neutral">Demo review</Badge>
                </div>
                <h3 className="mt-3 font-display text-[15px] font-bold leading-snug tracking-[-0.015em] text-navy-950">
                  {review.title}
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-600">{review.body}</p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <div>
                    <p className="text-xs font-bold text-navy-950">{review.author}</p>
                    <p className="text-[11px] text-slate-500">{review.role}</p>
                  </div>
                  <p className="shrink-0 text-[11px] text-slate-500">{formatDate(review.date)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section-pad bg-white">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow text-amber-600">Keep building</p>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-3xl">
                  More from {category.shortName}
                </h2>
              </div>
              <Link
                href={`/categories/${category.slug}`}
                className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
              >
                View category
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((entry) => (
                <ProductCard key={entry.id} product={entry} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
