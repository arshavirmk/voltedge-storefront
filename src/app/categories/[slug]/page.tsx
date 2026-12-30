import { ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog/catalog-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CATEGORY_MAP, isCategorySlug } from "@/data/categories";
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

      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative py-10 sm:py-12 lg:py-14">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: category.name },
            ]}
          />

          <div className="mt-7 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              <p className="eyebrow text-amber-400">
                <span className="font-mono text-[10px] font-bold text-slate-500">Category</span>
                {categoryProducts.length} {categoryProducts.length === 1 ? "product" : "products"}
                {startingPrice !== null ? ` · from ${formatCurrency(startingPrice)}` : ""}
              </p>
              <h1 className="mt-3 font-display text-[2.15rem] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-5xl">
                {category.name}
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300">
                {category.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  <Truck size={14} className="text-amber-400" aria-hidden="true" />
                  Free standard shipping over $250
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  <ShieldCheck size={14} className="text-amber-400" aria-hidden="true" />
                  Spec-first listings
                </span>
              </div>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-[var(--shadow-float)] sm:aspect-[16/9] lg:aspect-[16/10]">
              <Image
                src={category.image}
                alt={category.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pt-10">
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
