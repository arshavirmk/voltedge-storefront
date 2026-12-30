import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog/catalog-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { hasNoindexCatalogParams, type SearchParamsRecord } from "@/lib/catalog-query";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

const SHOP_TITLE = "Shop All Electrical Supplies";
const SHOP_DESCRIPTION =
  "Browse 28 electrical supplies across circuit protection, cables, LED lighting, wiring devices, test tools and power distribution. Filter by brand, price and stock.";

const TRUST_POINTS = [
  {
    icon: Truck,
    label: "Free standard shipping over $250",
  },
  {
    icon: ShieldCheck,
    label: "Clear specs on every listing",
  },
  {
    icon: RotateCcw,
    label: "30-day demo returns",
  },
];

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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop all" }]}
        label={`Catalog / ${SEED_PRODUCTS.length} products · ${CATEGORIES.length} categories`}
        title="Shop all electrical supplies"
        description="Circuit protection, cables, lighting, wiring devices, tools and power distribution — each listing with its specs, stock and demo reviews upfront. Use the filters to narrow the line card in seconds."
        size="lg"
        titleTransform="normal"
      />

      <section aria-label="Catalog benefits" className="border-b border-slate-300 bg-white">
        <ul className="container-page grid sm:grid-cols-3">
          {TRUST_POINTS.map((point) => (
            <li
              key={point.label}
              className="flex items-center gap-3.5 border-b border-slate-200 py-4 last:border-b-0 sm:border-b-0 sm:border-l sm:border-slate-200 sm:px-6 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0"
            >
              <span className="flex size-9 shrink-0 items-center justify-center border border-slate-300 bg-canvas text-navy-950">
                <point.icon size={17} aria-hidden="true" />
              </span>
              <span className="text-[13px] font-semibold leading-snug text-slate-700">
                {point.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page">
          <Suspense fallback={<CatalogSkeleton />}>
            <CatalogBrowser basePath="/shop" />
          </Suspense>
        </div>
      </section>
    </>
  );
}
