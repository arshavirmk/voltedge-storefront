import { ArrowUpRight, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog/catalog-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CATEGORIES, CATEGORY_MAP, isCategorySlug } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { getCategoryStartingPrice } from "@/lib/catalog";
import { hasNoindexCatalogParams, type SearchParamsRecord } from "@/lib/catalog-query";
import { formatCurrency } from "@/lib/format";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsRecord>;
}

export async function generateMetadata({ params, searchParams }: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  if (!isCategorySlug(slug)) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }
  const category = CATEGORY_MAP[slug];
  const noindex = hasNoindexCatalogParams(resolvedSearch);
  return buildPageMetadata({
    title: category.seoTitle,
    description: category.seoDescription,
    path: `/categories/${category.slug}`,
    noindex,
  });
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const [{ slug }] = await Promise.all([params, searchParams]);
  if (!isCategorySlug(slug)) notFound();

  const category = CATEGORY_MAP[slug];
  const categoryProducts = SEED_PRODUCTS.filter((product) => product.category === slug);
  const startingPrice = getCategoryStartingPrice(SEED_PRODUCTS, slug);
  const categoryNumber = String(
    CATEGORIES.findIndex((item) => item.slug === slug) + 1,
  ).padStart(2, "0");

  const structuredData = [
    collectionPageJsonLd({
      name: category.name,
      description: category.seoDescription,
      path: `/categories/${category.slug}`,
      items: categoryProducts.map((product) => ({
        name: product.name,
        path: `/product/${product.slug}`,
      })),
    }),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/shop" },
      { name: category.name, path: `/categories/${category.slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-75"
          aria-hidden="true"
        />
        <div className="container-page relative py-5 sm:py-7 lg:py-9">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: category.name },
            ]}
          />

          <div className="mt-5 grid gap-9 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-12">
            <div className="min-w-0">
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                <span className="h-px w-7 shrink-0 bg-amber-600" aria-hidden="true" />
                Category / C{categoryNumber} / {categoryProducts.length}{" "}
                {categoryProducts.length === 1 ? "product" : "products"}
              </p>
              <h1 className="type-condensed mt-3 text-[clamp(3rem,6.6vw,6rem)] leading-[0.94] text-navy-950">
                {category.name}
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-700">
                {category.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2 border border-slate-300 bg-white px-3 py-2">
                  <Truck size={14} className="text-amber-700" aria-hidden="true" />
                  Free standard shipping over $250
                </span>
                <span className="inline-flex items-center gap-2 border border-slate-300 bg-white px-3 py-2">
                  <ShieldCheck size={14} className="text-amber-700" aria-hidden="true" />
                  Spec-first listings
                </span>
              </div>

              <dl className="mt-7 grid max-w-md grid-cols-2 border-t border-navy-950/20 pt-4">
                <div className="border-r border-navy-950/15 pr-4">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500">
                    Products indexed
                  </dt>
                  <dd className="type-condensed mt-1.5 text-[2.2rem] leading-none text-navy-950">
                    {categoryProducts.length}
                  </dd>
                </div>
                <div className="pl-4">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500">
                    Starting at
                  </dt>
                  <dd className="type-condensed mt-1.5 text-[2.2rem] leading-none text-navy-950">
                    {startingPrice !== null ? formatCurrency(startingPrice) : "—"}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Category photo / representative equipment
              </p>
            </div>

            <div className="relative min-w-0 pb-4 pr-4" data-reveal-media>
              <div className="relative border border-navy-950 bg-white p-2 shadow-[12px_12px_0_0_#d5d0c2]">
                <span
                  className="busbar-draw absolute left-0 top-0 z-10 h-full w-[5px] bg-amber-500"
                  aria-hidden="true"
                />
                <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
                  <Image
                    src={category.image}
                    alt={category.imageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 44vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-2 bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-navy-950">
                    <span className="size-1.5 bg-amber-600" aria-hidden="true" />
                    Circuit / C{categoryNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-navy-950 bg-navy-950 px-4 py-3 text-white">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400">
                    {category.shortName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold">
                    {categoryProducts.length}{" "}
                    {categoryProducts.length === 1 ? "product" : "products"}
                    <ArrowUpRight size={14} className="text-amber-400" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page">
          <Suspense fallback={<CatalogSkeleton />}>
            <CatalogBrowser basePath={`/categories/${slug}`} fixedCategory={slug} />
          </Suspense>

          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-slate-500">
            Product availability, prices and demo reviews reflect this browser&apos;s demo data.
            Specifications and standards vary by product — confirm voltage, plug type, frequency and local
            code requirements before specifying real equipment.
          </p>
        </div>
      </section>
    </>
  );
}
