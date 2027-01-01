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

      <section className="relative overflow-hidden border-b border-line bg-mist">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-75"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-20 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.12),transparent_66%)]"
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
              <p className="eyebrow text-volt-deep">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-volt px-1.5 font-mono text-[10px] font-semibold text-white">
                  C{categoryNumber}
                </span>
                Category / {categoryProducts.length}{" "}
                {categoryProducts.length === 1 ? "product" : "products"}
                <span className="h-px w-7 bg-slate-300" aria-hidden="true" />
              </p>
              <h1 className="type-condensed mt-4 text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.92] tracking-[-0.045em] text-ink">
                {category.name}
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                {category.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 shadow-[0_1px_0_rgba(23,43,70,0.03)]">
                  <Truck size={14} className="text-volt-deep" aria-hidden="true" />
                  Free standard shipping over $250
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 shadow-[0_1px_0_rgba(23,43,70,0.03)]">
                  <ShieldCheck size={14} className="text-volt-deep" aria-hidden="true" />
                  Spec-first listings
                </span>
              </div>

              <dl className="mt-7 grid max-w-md grid-cols-2 border-t border-ink/15 pt-4">
                <div className="border-r border-ink/10 pr-4">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Products indexed
                  </dt>
                  <dd className="type-condensed mt-1.5 text-[2.2rem] leading-none text-ink">
                    {categoryProducts.length}
                  </dd>
                </div>
                <div className="pl-4">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Starting at
                  </dt>
                  <dd className="type-condensed mt-1.5 text-[2.2rem] leading-none text-ink">
                    {startingPrice !== null ? formatCurrency(startingPrice) : "—"}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-slate-500">
                Category photo / representative equipment
              </p>
            </div>

            <div className="relative min-w-0" data-reveal-media>
              <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white p-2.5 shadow-[0_30px_70px_-38px_rgba(14,34,56,0.5)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-ink">
                  <Image
                    src={category.image}
                    alt={category.imageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 44vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                    <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                    Circuit / C{categoryNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-3.5 text-ink">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    {category.shortName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1.5 font-display text-xs font-semibold">
                    {categoryProducts.length}{" "}
                    {categoryProducts.length === 1 ? "product" : "products"}
                    <ArrowUpRight size={13} className="text-volt-deep" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-9 sm:pb-24 sm:pt-12">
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
