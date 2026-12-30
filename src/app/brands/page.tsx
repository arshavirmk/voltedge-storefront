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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-navy-950 pb-3 pt-8 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:pt-10">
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
                  className="grid scroll-mt-28 gap-7 border-b border-slate-300 py-10 last:border-b-0 lg:grid-cols-12 lg:items-start lg:gap-10 lg:py-14"
                  data-reveal
                >
                  <div
                    className={cn(
                      "min-w-0 lg:sticky lg:top-28 lg:col-span-5",
                      reversed && "lg:order-2",
                    )}
                  >
                    <div className="relative border border-navy-950 bg-white p-2 shadow-[8px_8px_0_0_#d5d0c2]">
                      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
                        <Image
                          src={heroImage}
                          alt={`${brand.name} range highlight`}
                          fill
                          priority={index === 0}
                          sizes="(min-width: 1024px) 34vw, 100vw"
                          className="object-cover"
                        />
                        <span className="absolute left-3 top-3 inline-flex items-center gap-2 bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-navy-950">
                          <span className="size-1.5 bg-amber-600" aria-hidden="true" />
                          {brand.focus}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-navy-950/15 px-2 pb-0.5 pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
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
                        <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
                          {String(index + 1).padStart(2, "0")} / {brand.focus}
                        </p>
                        <h2 className="type-condensed mt-2 text-[clamp(2.4rem,4.2vw,3.8rem)] leading-[0.92] text-navy-950">
                          {brand.name}
                        </h2>
                      </div>
                      <span className="pb-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        {count} {count === 1 ? "product" : "products"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm font-bold text-navy-800">{brand.tagline}</p>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                      {brand.description}
                    </p>

                    <div className="mt-6 border-t border-slate-300 pt-4">
                      <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        Range highlights
                      </p>
                      <ul className="mt-2 divide-y divide-slate-200">
                        {highlights.map((product) => (
                          <li
                            key={product.id}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-2.5"
                          >
                            <Link
                              href={`/product/${product.slug}`}
                              className="rounded-sm text-[13px] font-semibold leading-snug text-navy-900 underline-offset-4 hover:text-amber-700 hover:underline"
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

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-300 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        {count} {count === 1 ? "product" : "products"} · From{" "}
                        <span className="font-bold text-navy-950">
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

          <div className="relative mt-8 overflow-hidden border-t-[4px] border-amber-500 bg-navy-950 p-8 text-white sm:p-10">
            <div
              className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="flex items-center gap-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-400">
                  <span className="h-px w-7 bg-amber-500" aria-hidden="true" />
                  Full line card
                </p>
                <h2 className="type-condensed mt-3 text-[clamp(2.2rem,4.1vw,3.6rem)] uppercase leading-[0.9] text-white">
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
