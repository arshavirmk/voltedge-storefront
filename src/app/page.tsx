import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Headset,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { NewsletterForm } from "@/components/ui/newsletter-form";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { DEMO_PRINCIPLES, FAQ_HOME_QUESTIONS, FAQ_ITEMS, type FaqItem } from "@/data/content";
import { SEED_PRODUCTS } from "@/data/products";
import { getCategoryIcon } from "@/lib/category-icons";
import {
  getBrandCounts,
  getCategoryCounts,
  getCategoryStartingPrice,
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { homeJsonLd } from "@/lib/json-ld";
import { buildPageMetadata, SITE_DESCRIPTION } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export const metadata: Metadata = buildPageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
});

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Spec-first listings",
    description: "Ratings, standards and package contents stated upfront, not buried.",
  },
  {
    icon: Truck,
    title: "Free shipping over $250",
    description: "Standard ground is free once discounted merchandise reaches $250.",
  },
  {
    icon: RotateCcw,
    title: "30-day demo returns",
    description: "Unused items, straightforward process. Full illustrative policy online.",
  },
  {
    icon: Headset,
    title: "Support that speaks electrical",
    description: "Spec or fit questions? Our demo desk is one email away, Mon–Fri.",
  },
];

const OFFER_CODES = [
  { code: "VOLT10", title: "10% off", note: "Any merchandise total" },
  { code: "POWER25", title: "$25 off", note: "Merchandise of $200 or more" },
  { code: "FREESHIP", title: "Free shipping", note: "Standard ground delivery" },
];

interface CategoryTile {
  category: Category;
  span: string;
  taglineLines: string;
  large: boolean;
}

function buildCategoryTiles(): CategoryTile[] {
  const [featured, ...rest] = CATEGORIES;
  if (!featured) return [];
  const topFour = rest.slice(0, 4);
  const bottomTwo = rest.slice(4);
  return [
    {
      category: featured,
      span: "sm:col-span-2 lg:col-span-2 lg:row-span-2",
      taglineLines: "line-clamp-3 max-w-md",
      large: true,
    },
    ...topFour.map((category) => ({
      category,
      span: "lg:min-h-0",
      taglineLines: "line-clamp-2",
      large: false,
    })),
    ...bottomTwo.map((category) => ({
      category,
      span: "sm:col-span-2 lg:col-span-2 lg:min-h-0",
      taglineLines: "line-clamp-2 sm:line-clamp-1",
      large: false,
    })),
  ];
}

export default function HomePage() {
  const featuredProducts = getFeaturedProducts(SEED_PRODUCTS, 8);
  const newArrivals = getNewArrivals(SEED_PRODUCTS, 4);
  const categoryCounts = getCategoryCounts(SEED_PRODUCTS);
  const brandCounts = getBrandCounts(SEED_PRODUCTS);
  const categoryTiles = buildCategoryTiles();
  const homeFaqs = FAQ_HOME_QUESTIONS.map((question) =>
    FAQ_ITEMS.find((item) => item.question === question),
  ).filter((item): item is FaqItem => Boolean(item));

  return (
    <>
      <JsonLd data={homeJsonLd()} />

      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="blueprint-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="absolute -right-48 -top-24 size-[560px] rounded-full bg-amber-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-page relative py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="fade-up">
              <p className="eyebrow text-amber-400">
                <span className="h-px w-7 bg-amber-400" aria-hidden="true" />
                Electrical supplies for trade &amp; industry
              </p>
              <h1 className="mt-5 font-display text-[2.65rem] font-extrabold leading-[1.01] tracking-[-0.045em] sm:text-6xl lg:text-[4.05rem]">
                The current
                <br />
                <span className="text-amber-400">standard.</span>
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-base">
                From branch-circuit breakers to hybrid inverters, VoltEdge stocks the components
                contractors and maintenance teams rely on — with the specs upfront, honest photography
                and no guesswork.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/shop" size="lg">
                  Shop the catalog
                  <ArrowRight size={17} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="#categories" variant="outline-light" size="lg">
                  Explore categories
                </ButtonLink>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-5 border-t border-white/10 pt-6">
                {[
                  { label: "Curated products", value: String(SEED_PRODUCTS.length) },
                  { label: "Categories", value: String(CATEGORIES.length) },
                  { label: "Specialist brands", value: String(BRANDS.length) },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dd className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
                      {stat.value}
                    </dd>
                    <dt className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-navy-900 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)] sm:aspect-[5/4] lg:aspect-[4/5]">
                <Image
                  src="/images/editorial/hero.jpg"
                  alt="Electrician testing a DIN-rail circuit breaker inside a distribution panel"
                  fill
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/10 to-navy-950/5"
                  aria-hidden="true"
                />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/70 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur sm:left-5 sm:top-5">
                  <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  Field-ready components
                </div>

                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-navy-950/85 p-4 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-400">
                    Featured this week
                  </p>
                  <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-[15px] font-bold leading-snug text-white sm:text-base">
                        VX-820 Digital Multimeter, 600V CAT III
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        4,000-count true-RMS · NCV detection ·{" "}
                        <span className="font-bold text-white">$79.00</span>
                      </p>
                    </div>
                    <ButtonLink
                      href="/product/vx-820-digital-multimeter"
                      size="sm"
                      className="shrink-0"
                    >
                      View
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Why shop with VoltEdge" className="border-b border-slate-200 bg-white">
        <ul className="container-page grid grid-cols-1 gap-x-8 gap-y-6 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((point) => (
            <li key={point.title} className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                <point.icon size={19} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-navy-950">{point.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                  {point.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="categories" className="section-pad scroll-mt-28 bg-canvas">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] text-slate-500">01</span>
                Shop by system
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
                Every part has a place in the circuit.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Seven focused collections covering the full path from the service entrance to the final
              fixture. Start with the system you’re working on.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[178px] lg:grid-cols-4">
            {categoryTiles.map(({ category, span, taglineLines, large }) => {
              const Icon = getCategoryIcon(category.slug);
              const count = categoryCounts[category.slug];
              const startingPrice = getCategoryStartingPrice(SEED_PRODUCTS, category.slug);
              return (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className={cn(
                    "group relative flex min-h-[190px] flex-col justify-end overflow-hidden rounded-2xl bg-navy-900 p-5 text-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float focus-visible:-outline-offset-2 focus-visible:outline-amber-400 sm:p-6",
                    large && "min-h-[300px]",
                    span,
                  )}
                >
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes={
                      large
                        ? "(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                        : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    }
                    className="object-cover opacity-75 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/10"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-white/15 bg-navy-950/60 text-amber-400 backdrop-blur">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <h3
                      className={cn(
                        "mt-3 font-display font-extrabold leading-tight tracking-[-0.03em]",
                        large ? "text-2xl" : "text-xl",
                      )}
                    >
                      {category.shortName}
                    </h3>
                    <p className={cn("mt-1 text-[12.5px] leading-relaxed text-slate-300", taglineLines)}>
                      {category.tagline}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-200">
                        {count} {count === 1 ? "product" : "products"}
                        <span className="text-slate-400">
                          {" "}
                          · from {startingPrice !== null ? formatCurrency(startingPrice) : "—"}
                        </span>
                      </p>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 transition-colors group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-navy-950">
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] text-slate-500">02</span>
                Crew picks
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
                Built to be reached for.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                From panel protection to test gear, these are the workhorse components our fictional
                crews spec most. Every price, spec and demo review is listed upfront.
              </p>
            </div>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
            >
              View all {SEED_PRODUCTS.length} products
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white pb-16 sm:pb-20 lg:pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[28px] bg-navy-950 text-white shadow-[var(--shadow-float)]">
            <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative grid lg:grid-cols-[1.06fr_0.94fr]">
              <div className="p-7 sm:p-10 lg:p-12 xl:p-14">
                <p className="eyebrow text-amber-400">
                  <span className="font-mono text-[10px] text-slate-400">03</span>
                  Trade offers
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl">
                  Three simple ways to save.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                  Combine catalog sale prices with one demo promo code at cart or checkout. One code per
                  order — pick the one that works hardest for your basket.
                </p>

                <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
                  {OFFER_CODES.map((offer) => (
                    <div
                      key={offer.code}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                    >
                      <span className="inline-flex rounded-md border border-amber-400/40 bg-amber-400/10 px-2 py-1 font-mono text-[11px] font-bold tracking-[0.08em] text-amber-300">
                        {offer.code}
                      </span>
                      <p className="mt-2.5 font-display text-base font-bold tracking-[-0.02em] text-white">
                        {offer.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-slate-400">{offer.note}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <ButtonLink href="/shop?availability=on_sale" size="md">
                    Shop sale items
                    <ArrowRight size={16} aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink href="/faq" variant="outline-light" size="md">
                    How pricing works
                  </ButtonLink>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
                  Demo promo codes. Discounts apply to merchandise before tax; free standard shipping
                  unlocks after discounts at $250.
                </p>
              </div>

              <div className="relative hidden min-h-[360px] lg:block">
                <Image
                  src="/images/editorial/cta-technician.jpg"
                  alt="Electrical technician wiring a control cabinet on site"
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-6 right-6 max-w-[250px] rounded-2xl border border-white/15 bg-navy-950/85 px-5 py-4 backdrop-blur-md">
                  <p className="eyebrow text-amber-400">One code per order</p>
                  <p className="mt-1.5 text-sm font-semibold leading-snug text-white">
                    Choose the offer that saves you the most at checkout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] text-slate-500">04</span>
                Specialist brands
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
                Eight brands. One trusted bench.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                Each VoltEdge house brand owns one slice of the electrical system, so every product is
                backed by focused engineering and clear documentation.
              </p>
            </div>
            <Link
              href="/brands"
              className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
            >
              Meet the brands
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-4">
            {BRANDS.map((brand, index) => {
              const count = brandCounts[brand.slug] ?? 0;
              return (
                <li key={brand.slug} className="bg-white">
                  <Link
                    href={`/shop?brand=${brand.slug}`}
                    className="group flex h-full flex-col bg-white p-5 transition-colors duration-200 hover:bg-navy-950 focus-visible:-outline-offset-2 focus-visible:outline-amber-500 sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-slate-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <ArrowUpRight
                        size={16}
                        className="text-slate-300 transition-colors group-hover:text-amber-400"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-7 font-display text-lg font-extrabold tracking-[-0.035em] text-navy-950 transition-colors group-hover:text-white sm:text-xl">
                      {brand.name}
                    </p>
                    <p className="mt-1 text-[10.5px] font-extrabold uppercase leading-snug tracking-[0.11em] text-amber-700 transition-colors group-hover:text-amber-400">
                      {brand.focus}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-slate-600 transition-colors group-hover:text-slate-300">
                      {brand.tagline}
                    </p>
                    <p className="mt-4 text-[11px] font-bold text-slate-500 transition-colors group-hover:text-slate-400">
                      {count} {count === 1 ? "product" : "products"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative pb-10 pr-8 sm:pb-12 sm:pr-12">
            <div className="relative aspect-[4/3] w-[88%] overflow-hidden rounded-[28px] bg-slate-100 shadow-card">
              <Image
                src="/images/editorial/about-engineer.jpg"
                alt="Electrical engineer inspecting wiring inside an industrial control cabinet"
                fill
                sizes="(min-width: 1024px) 40vw, 85vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-0 right-0 aspect-[4/5] w-[42%] max-w-[240px] overflow-hidden rounded-2xl border-4 border-white bg-slate-100 shadow-float">
              <Image
                src="/images/editorial/about-field.jpg"
                alt="Electrician checking a distribution board with a clamp meter"
                fill
                sizes="(min-width: 1024px) 18vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] text-slate-500">05</span>
              Inside the demo
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
              Built like a product, not a template.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600">
              VoltEdge is a portfolio demonstration of a complete electrical-supply storefront: clear
              product data, dependable pricing logic and a checkout that explains itself. Everything
              works end to end — entirely in your browser.
            </p>

            <ul className="mt-7 space-y-4">
              {DEMO_PRINCIPLES.map((principle, index) => (
                <li key={principle.title} className="flex gap-3.5">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-100 font-mono text-[10px] font-extrabold text-amber-800">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-navy-950">{principle.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-600">
                      {principle.description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/about" variant="secondary">
                How the demo works
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Check size={14} className="text-emerald-600" aria-hidden="true" />
                No sign-up required to browse
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] text-slate-500">06</span>
                Just landed
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
                Fresh off the spec sheet.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                The newest additions to the VoltEdge line card — from high-output lamps to smart
                controls and hybrid power.
              </p>
            </div>
            <Link
              href="/shop?sort=newest"
              className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
            >
              See all new arrivals
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <div>
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] text-slate-500">07</span>
              Good to know
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
              Questions, answered plainly.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Shipping, promo codes, compatibility and how the demo stores your data — no fine print.
            </p>

            <div className="mt-7 border-t border-slate-200">
              {homeFaqs.map((faq) => (
                <details key={faq.question} className="group border-b border-slate-200 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm font-display text-[15px] font-bold text-navy-950 [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <Plus
                      size={17}
                      className="shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-45 group-open:text-navy-950"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2.5 pr-8 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>

            <div className="mt-6">
              <Link
                href="/faq"
                className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
              >
                Read all FAQs
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-navy-950 p-7 text-white sm:p-10">
            <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
            <div
              className="absolute -right-16 -top-16 size-56 rounded-full bg-amber-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-amber-400 text-navy-950">
                <Zap size={21} aria-hidden="true" />
              </span>
              <p className="eyebrow mt-6 text-amber-400">The VoltEdge brief</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-[2rem]">
                Good specs. Better projects.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                One short dispatch a month: new arrivals, promo codes and practical spec notes for your
                next install. Demo form — nothing is sent or stored.
              </p>
              <NewsletterForm className="mt-7" />
              <div className="mt-6 flex flex-wrap gap-2">
                <Badge tone="dark" className="border-white/15 bg-white/5 text-slate-200">
                  Monthly
                </Badge>
                <Badge tone="dark" className="border-white/15 bg-white/5 text-slate-200">
                  No spam
                </Badge>
                <Badge tone="dark" className="border-white/15 bg-white/5 text-slate-200">
                  Unsubscribe anytime
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
