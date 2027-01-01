import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { formatCurrency } from "@/lib/format";
import { breadcrumbJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Explore the eight specialist brands in the VoltEdge demo line card — from circuit protection and wiring devices to test instruments, lighting and industrial power.";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Brands",
  description: DESCRIPTION,
  path: "/brands",
});

export default function BrandsPage() {
  const totalProducts = SEED_PRODUCTS.length;
  const brandIndex = BRANDS.map((brand) => {
    const products = SEED_PRODUCTS.filter((product) => product.brand === brand.slug).sort(
      (a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name),
    );
    const fromPriceCents = products.reduce(
      (min, product) => Math.min(min, product.priceCents),
      Number.POSITIVE_INFINITY,
    );
    return {
      brand,
      highlights: products.slice(0, 3),
      count: products.length,
      fromPriceCents: Number.isFinite(fromPriceCents) ? fromPriceCents : 0,
      heroImage: products[0]?.images[0]?.src ?? "/images/editorial/about-engineer.jpg",
    };
  });

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Brands", path: "/brands" },
        ])}
      />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Brands" }]}
        label={`Line card / ${BRANDS.length} specialist brands · ${CATEGORIES.length} categories`}
        title="Eight specialist brands. One dependable supply."
        description="VoltEdge is a fictional distributor, and each house brand below focuses on one part of the electrical trade — protection, connectivity, lighting, tools or heavy-duty power. Every product is demo data, but the specs are written the way a real spec sheet should be."
        size="lg"
        titleTransform="normal"
      />

      <section className="bg-canvas pb-20 sm:pb-24">
        <div className="container-page">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 pt-8 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:pt-10">
            <span>Line card index / 01–{String(BRANDS.length).padStart(2, "0")}</span>
            <span>
              {totalProducts} products / {CATEGORIES.length} categories
            </span>
          </div>

          {brandIndex.map(
            ({ brand, highlights, count, fromPriceCents, heroImage }, index) => {
              const reversed = index % 2 === 1;

              return (
                <article
                  key={brand.slug}
                  id={brand.slug}
                  className="grid scroll-mt-28 gap-7 border-b border-line py-10 last:border-b-0 lg:grid-cols-12 lg:items-start lg:gap-10 lg:py-14"
                  data-reveal
                >
                  <div
                    className={cn(
                      "min-w-0 lg:sticky lg:top-28 lg:col-span-5",
                      reversed && "lg:order-2",
                    )}
                  >
                    <div className="relative overflow-hidden rounded-[24px] border border-white/80 bg-white p-2.5 shadow-[0_28px_60px_-38px_rgba(14,34,56,0.5)]">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[17px] bg-ink">
                        <Image
                          src={heroImage}
                          alt={`${brand.name} range highlight`}
                          fill
                          priority={index === 0}
                          sizes="(min-width: 1024px) 34vw, 100vw"
                          className="object-cover"
                        />
                        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                          <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                          {brand.focus}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                        <span>{brand.name} / range photo</span>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "min-w-0 lg:col-span-7",
                      reversed && "lg:order-1",
                    )}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-volt-deep">
                          {String(index + 1).padStart(2, "0")} / {brand.focus}
                        </p>
                        <h2 className="type-condensed mt-2 text-[clamp(2.4rem,4.2vw,3.8rem)] leading-[0.92] tracking-[-0.04em] text-ink">
                          {brand.name}
                        </h2>
                      </div>
                      <span className="pb-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        {count} {count === 1 ? "product" : "products"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm font-semibold text-ink">{brand.tagline}</p>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                      {brand.description}
                    </p>

                    <div className="mt-6 rounded-[20px] border border-line bg-white p-4 shadow-[0_18px_44px_-40px_rgba(14,34,56,0.5)]">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-slate-500">
                        Range highlights
                      </p>
                      <ul className="mt-2 divide-y divide-line">
                        {highlights.map((product) => (
                          <li
                            key={product.id}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-3"
                          >
                            <Link
                              href={`/product/${product.slug}`}
                              className="rounded-sm text-[13px] font-semibold leading-snug text-ink underline-offset-4 hover:text-volt-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                            >
                              {product.name}
                            </Link>
                            <span className="shrink-0 font-mono text-[11.5px] font-semibold tabular-nums text-slate-500">
                              {formatCurrency(product.priceCents)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        {count} {count === 1 ? "product" : "products"} / From{" "}
                        <span className="font-semibold text-ink">
                          {formatCurrency(fromPriceCents)}
                        </span>
                      </p>
                      <ButtonLink
                        href={`/shop?brand=${brand.slug}`}
                        variant="secondary"
                        size="sm"
                        className="self-start sm:self-auto"
                      >
                        Shop {brand.name}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </ButtonLink>
                    </div>
                  </div>
                </article>
              );
            },
          )}

          <div className="relative mt-10 overflow-hidden rounded-[28px] bg-ink p-8 text-white sm:p-10">
            <div
              className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-20 -top-24 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.55),transparent_66%)]"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-aqua">
                  <span className="h-px w-7 bg-aqua" aria-hidden="true" />
                  Full line card
                </p>
                <h2 className="type-condensed mt-3 text-[clamp(2.2rem,4.1vw,3.6rem)] leading-[0.94] tracking-[-0.035em] text-white">
                  Need the full {totalProducts}-product line card?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  Filter the whole demo catalog by brand, category, stock or price, then compare specs
                  side by side. Remember: VoltEdge is a fictional brand and nothing here is for sale.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/shop" variant="primary">
                  Browse all products
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/faq" variant="outline-light">
                  Read the FAQ
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
