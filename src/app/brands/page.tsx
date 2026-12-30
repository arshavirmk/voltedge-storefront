import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { formatCurrency } from "@/lib/format";
import { breadcrumbJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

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

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70"
          aria-hidden="true"
        />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] font-bold text-slate-500">Line card</span>
              {BRANDS.length} specialist brands · {CATEGORIES.length} categories
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-navy-950 sm:text-[2.6rem]">
              Eight specialist brands. One dependable supply.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              VoltEdge is a fictional distributor, and each house brand below focuses on one part of
              the electrical trade — protection, connectivity, lighting, tools or heavy-duty power.
              Every product is demo data, but the specs are written the way a real spec sheet should
              be.
            </p>
            <dl className="mt-7 grid max-w-xl grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
                <dt className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Brands
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                  {BRANDS.length}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
                <dt className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Demo products
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                  {totalProducts}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
                <dt className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Categories
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                  {CATEGORIES.length}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page">
          <div className="grid gap-5 lg:grid-cols-2">
            {brandIndex.map(({ brand, highlights, count, fromPriceCents, heroImage }) => (
              <article
                key={brand.slug}
                id={brand.slug}
                className="scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-card"
              >
                <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100 sm:aspect-[16/6]">
                  <Image
                    src={heroImage}
                    alt={`${brand.name} range highlight`}
                    fill
                    sizes="(min-width: 1024px) 560px, 100vw"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                    <p className="font-display text-xl font-extrabold tracking-[-0.025em] text-white sm:text-2xl">
                      {brand.name}
                    </p>
                    <Badge
                      tone="dark"
                      className="shrink-0 border-white/20 bg-white/10 text-white backdrop-blur-sm"
                    >
                      {brand.focus}
                    </Badge>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-sm font-bold text-navy-800">{brand.tagline}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{brand.description}</p>

                  <p className="mt-5 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                    Range highlights
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {highlights.map((product) => (
                      <li key={product.id} className="flex items-baseline justify-between gap-3">
                        <Link
                          href={`/product/${product.slug}`}
                          className="rounded-sm text-[13px] font-semibold leading-snug text-navy-900 underline-offset-4 hover:underline"
                        >
                          {product.name}
                        </Link>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
                          {formatCurrency(product.priceCents)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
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
                      <ArrowRight size={14} aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="relative mt-10 overflow-hidden rounded-[28px] bg-navy-950 p-8 text-white sm:p-10">
            <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
            <div
              className="absolute -right-16 -top-20 size-64 rounded-full bg-amber-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow text-amber-400">Full line card</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-3xl">
                  Need the other 28 products?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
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
