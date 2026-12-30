import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog/catalog-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { hasNoindexCatalogParams, type SearchParamsRecord } from "@/lib/catalog-query";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

const SHOP_TITLE = "Shop All Electrical Supplies";
const SHOP_DESCRIPTION =
  "Browse 28 electrical supplies across circuit protection, cables, LED lighting, wiring devices, test tools and power distribution. Filter by brand, price and stock.";

interface ShopPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const resolved = await searchParams;
  const noindex = hasNoindexCatalogParams(resolved);
  return buildPageMetadata({
    title: SHOP_TITLE,
    description: SHOP_DESCRIPTION,
    path: "/shop",
    noindex,
  });
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  await searchParams;

  const structuredData = [
    collectionPageJsonLd({
      name: SHOP_TITLE,
      description: SHOP_DESCRIPTION,
      path: "/shop",
      items: SEED_PRODUCTS.map((product) => ({
        name: product.name,
        path: `/product/${product.slug}`,
      })),
    }),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Shop all", path: "/shop" },
    ]),
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop all" }]} />

          <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] font-bold text-slate-500">Catalog</span>
                {SEED_PRODUCTS.length} products · {CATEGORIES.length} categories
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-navy-950 sm:text-[2.6rem]">
                Shop all electrical supplies
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Circuit protection, cables, lighting, wiring devices, tools and power distribution — each
                listing with its specs, stock and demo reviews upfront. Use the filters to narrow the line
                card in seconds.
              </p>
            </div>

            <ul className="hidden shrink-0 flex-col gap-2.5 text-xs font-semibold text-slate-600 sm:flex">
              <li className="flex items-center gap-2">
                <Truck size={15} className="text-amber-600" aria-hidden="true" />
                Free standard shipping over $250
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-amber-600" aria-hidden="true" />
                Clear specs on every listing
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw size={15} className="text-amber-600" aria-hidden="true" />
                30-day demo returns
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pt-10">
        <div className="container-page">
          <Suspense fallback={<CatalogSkeleton />}>
            <CatalogBrowser basePath="/shop" />
          </Suspense>
        </div>
      </section>
    </>
  );
}
