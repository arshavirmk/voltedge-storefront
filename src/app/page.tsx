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
import { ButtonLink } from "@/components/ui/button";
import { NewsletterForm } from "@/components/ui/newsletter-form";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { DEMO_PRINCIPLES, FAQ_HOME_QUESTIONS, FAQ_ITEMS, type FaqItem } from "@/data/content";
import { SEED_PRODUCTS } from "@/data/products";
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

function SectionMarker({
  index,
  label,
  tone = "paper",
}: {
  index: string;
  label: string;
  tone?: "paper" | "dark" | "signal";
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em]",
        tone === "dark" && "text-slate-300",
        tone === "paper" && "text-slate-600",
        tone === "signal" && "text-black",
      )}
    >
      <span
        className={cn(
          tone === "dark" ? "text-amber-400" : "text-amber-700",
          tone === "signal" && "text-black",
        )}
      >
        {index}
      </span>
      <span
        className={cn(
          "h-px w-7",
          tone === "dark" && "bg-white/25",
          tone === "paper" && "bg-slate-300",
          tone === "signal" && "bg-black/40",
        )}
        aria-hidden="true"
      />
      {label}
    </p>
  );
}

export default function HomePage() {
  const featuredProducts = getFeaturedProducts(SEED_PRODUCTS, 4);
  const newArrivals = getNewArrivals(SEED_PRODUCTS, 4);
  const categoryCounts = getCategoryCounts(SEED_PRODUCTS);
  const brandCounts = getBrandCounts(SEED_PRODUCTS);
  const homeFaqs = FAQ_HOME_QUESTIONS.map((question) =>
    FAQ_ITEMS.find((item) => item.question === question),
  ).filter((item): item is FaqItem => Boolean(item));

  return (
    <>
      <JsonLd data={homeJsonLd()} />

      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas text-navy-950">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
        <div className="container-page relative py-8 sm:py-10 lg:py-14">
          <div className="grid items-start gap-10 lg:grid-cols-[1.16fr_0.84fr] lg:gap-10 xl:gap-14">
            <div className="min-w-0">
              <div className="hero-fade flex flex-wrap items-center justify-between gap-2 border-b border-navy-950/15 pb-4 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-600">
                <span className="flex items-center gap-2.5">
                  <span className="size-2 bg-amber-600" aria-hidden="true" />
                  Trade &amp; industrial supply
                </span>
                <span className="text-slate-500">Line card / 2026</span>
              </div>

              <h1 className="type-condensed mt-7 text-[clamp(3.9rem,9.2vw,8.6rem)] uppercase leading-[0.84] tracking-[-0.025em] text-navy-950 sm:mt-8">
                <span className="hero-line">
                  <span>The current</span>
                </span>
                <span className="hero-line">
                  <span className="delay-2 text-amber-600">standard.</span>
                </span>
              </h1>

              <p className="hero-fade delay-3 mt-7 max-w-xl text-[15px] leading-relaxed text-slate-700 sm:text-base">
                From branch-circuit breakers to hybrid inverters, VoltEdge stocks the components
                contractors and maintenance teams rely on — with the specs upfront, honest photography
                and no guesswork.
              </p>

              <div className="hero-fade delay-4 mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
                <ButtonLink href="/shop" size="lg">
                  Shop the catalog
                  <ArrowRight size={17} aria-hidden="true" />
                </ButtonLink>
                <Link
                  href="#categories"
                  className="group inline-flex items-center gap-2 border-b-2 border-navy-950/25 pb-1 text-sm font-bold text-navy-950 transition-colors hover:border-amber-600 hover:text-amber-700"
                >
                  Explore categories
                  <ArrowRight
                    size={15}
                    className="rotate-90 transition-transform group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <dl className="hero-fade delay-5 mt-10 grid max-w-xl grid-cols-3 border-t border-navy-950/20 pt-5">
                {[
                  { label: "Curated products", value: String(SEED_PRODUCTS.length) },
                  { label: "Categories", value: String(CATEGORIES.length) },
                  { label: "Specialist brands", value: String(BRANDS.length) },
                ].map((stat, index) => (
                  <div
                    key={stat.label}
                    className={cn("pr-3", index > 0 && "border-l border-navy-950/15 pl-4 sm:pl-6")}
                  >
                    <dd className="type-condensed text-[2.4rem] leading-none text-navy-950 sm:text-[2.9rem]">
                      {stat.value}
                    </dd>
                    <dt className="mt-2 text-[10px] font-extrabold uppercase leading-snug tracking-[0.12em] text-slate-600 sm:text-[11px]">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hero-fade delay-2 relative min-w-0 pb-3 pr-3 lg:sticky lg:top-32">
              <div className="relative border border-navy-950 bg-white p-2 shadow-[12px_12px_0_0_#d5d0c2] sm:p-2.5">
                <div className="busbar-draw delay-3 absolute left-0 top-0 z-10 h-full w-[5px] bg-amber-500" aria-hidden="true" />
                <div className="relative aspect-[4/5] overflow-hidden bg-navy-900">
                  <Image
                    src="/images/editorial/hero.jpg"
                    alt="Electrician testing a DIN-rail circuit breaker inside a distribution panel"
                    fill
                    priority
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="hero-media object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/10 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="absolute left-3 top-3 inline-flex items-center gap-2 bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-navy-950 sm:left-4 sm:top-4">
                    <span className="size-1.5 bg-amber-600" aria-hidden="true" />
                    Field-ready components
                  </div>

                  <div className="absolute inset-x-3 bottom-3 border-t-[3px] border-amber-500 bg-navy-950 p-4 text-white sm:inset-x-4 sm:bottom-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400">
                          Featured this week
                        </p>
                        <p className="mt-2 font-display text-[16px] font-bold leading-snug tracking-[-0.015em] text-white sm:text-[17px]">
                          VX-820 Digital Multimeter, 600V CAT III
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          4,000-count true-RMS · NCV detection ·{" "}
                          <span className="font-bold text-white">$79.00</span>
                        </p>
                      </div>
                      <Link
                        href="/product/vx-820-digital-multimeter"
                        aria-label="View VX-820 Digital Multimeter"
                        className="inline-flex size-10 shrink-0 items-center justify-center bg-amber-500 text-navy-950 transition-colors hover:bg-white"
                      >
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-4 flex items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                <span>Panel photo / field use</span>
                <span>{SEED_PRODUCTS.length} SKUs live</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Why shop with VoltEdge" className="border-b border-slate-200 bg-white">
        <ul className="container-page grid grid-cols-1 gap-x-8 gap-y-5 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((point, index) => (
            <li
              key={point.title}
              className={cn(
                "flex items-start gap-3.5",
                index > 0 && "lg:border-l lg:border-slate-200 lg:pl-6",
              )}
            >
              <span className="flex size-9 shrink-0 items-center justify-center border border-slate-300 bg-white text-navy-950">
                <point.icon size={17} aria-hidden="true" />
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

      <section id="categories" className="section-pad relative scroll-mt-28 overflow-hidden bg-navy-950 text-white">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative">
          <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14 xl:gap-20">
            <div data-reveal>
              <SectionMarker index="01" label="Circuit directory" tone="dark" />
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5.2vw,4.7rem)] uppercase leading-[0.88] text-white">
                Start at the source.
                <br />
                Work through the system.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
                Seven focused collections covering the full path from the service entrance to the final
                fixture. Each row is a circuit; each part has a job.
              </p>

              <dl className="mt-8 grid max-w-sm grid-cols-2 border-y border-white/15 text-sm">
                <div className="border-r border-white/15 py-4 pr-4">
                  <dt className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-slate-400">
                    Live circuits
                  </dt>
                  <dd className="type-condensed mt-1.5 text-3xl text-white">{CATEGORIES.length}</dd>
                </div>
                <div className="py-4 pl-4">
                  <dt className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-slate-400">
                    Products indexed
                  </dt>
                  <dd className="type-condensed mt-1.5 text-3xl text-white">{SEED_PRODUCTS.length}</dd>
                </div>
              </dl>

              <Link href="/shop" className="group mt-8 inline-flex items-center gap-2 text-sm font-bold text-white">
                <span className="border-b-2 border-amber-400 pb-1 transition-colors group-hover:border-white">
                  View the full catalog
                </span>
                <ArrowRight
                  size={16}
                  className="text-amber-400 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div data-reveal className="reveal-delay-1">
              <div className="flex items-center justify-between border-b border-white/25 pb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                <span>Ref / Category</span>
                <span className="hidden sm:inline">Products · Starting at</span>
                <span className="sm:hidden">Price</span>
              </div>
              <ul>
                {CATEGORIES.map((category, index) => {
                  const count = categoryCounts[category.slug];
                  const startingPrice = getCategoryStartingPrice(SEED_PRODUCTS, category.slug);
                  return (
                    <li key={category.slug}>
                      <Link
                        href={`/categories/${category.slug}`}
                        className="group relative grid grid-cols-[2rem_4.25rem_minmax(0,1fr)_1.5rem] items-center gap-3 border-b border-white/10 py-3.5 pl-3 pr-1 transition-colors duration-200 hover:bg-white/[0.05] focus-visible:bg-white/[0.07] sm:grid-cols-[2.5rem_5.5rem_minmax(0,1fr)_9rem_2rem] sm:gap-5 sm:py-4 sm:pl-4"
                      >
                        <span className="absolute left-0 top-0 h-full w-[3px] origin-top scale-y-0 bg-amber-500 transition-transform duration-300 group-hover:scale-y-100" aria-hidden="true" />
                        <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-amber-400">
                          C{index + 1}
                        </span>
                        <span className="relative aspect-[5/4] overflow-hidden bg-navy-900">
                          <Image
                            src={category.image}
                            alt=""
                            fill
                            sizes="(min-width: 640px) 90px, 70px"
                            className="object-cover opacity-80 grayscale-[35%] transition duration-500 ease-out group-hover:scale-[1.06] group-hover:opacity-100 group-hover:grayscale-0"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[17px] font-bold leading-tight tracking-[-0.02em] text-white transition-colors group-hover:text-amber-400 sm:text-[21px] lg:text-[23px]">
                            {category.shortName}
                          </span>
                          <span className="mt-1 hidden text-[12.5px] leading-snug text-slate-400 sm:line-clamp-1 lg:block">
                            {category.tagline}
                          </span>
                          <span className="mt-1.5 block text-[11.5px] font-semibold text-slate-400 sm:hidden">
                            {count} {count === 1 ? "product" : "products"}
                            {startingPrice !== null ? ` · from ${formatCurrency(startingPrice)}` : ""}
                          </span>
                        </span>
                        <span className="hidden text-right sm:block">
                          <span className="block text-[12.5px] font-bold text-white">
                            {count} {count === 1 ? "product" : "products"}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10.5px] text-slate-400">
                            {startingPrice !== null ? `from ${formatCurrency(startingPrice)}` : "—"}
                          </span>
                        </span>
                        <span className="hidden size-8 items-center justify-center border border-white/15 text-slate-300 transition-colors group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-navy-950 sm:flex">
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <SectionMarker index="02" label="Crew picks" />
              <h2 className="type-condensed mt-4 text-[clamp(2.8rem,5.4vw,4.9rem)] uppercase leading-[0.88] text-navy-950">
                Built to be
                <br />
                reached for.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                From panel protection to test gear, these are the workhorse components our fictional
                crews spec most. Every price, spec and demo review is listed upfront.
              </p>
              <Link href="/shop" className="text-link group mt-5">
                View all {SEED_PRODUCTS.length} products
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                data-reveal
                className={cn("h-full", `reveal-delay-${(index % 4) + 1}`)}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-amber-500 text-black">
        <div className="diagonal-lines pointer-events-none absolute inset-y-0 right-0 hidden w-[22%] opacity-35 lg:block" aria-hidden="true" />
        <div className="container-page relative py-14 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <div data-reveal>
              <SectionMarker index="03" label="Trade offers" tone="signal" />
              <h2 className="type-condensed mt-4 text-[clamp(3.1rem,6vw,5.6rem)] uppercase leading-[0.84] text-black">
                Three ways
                <br />
                to save.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-black">
                Combine catalog sale prices with one demo promo code at cart or checkout. One code per
                order — pick the one that works hardest for your basket.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <ButtonLink href="/shop?availability=on_sale" variant="secondary" size="lg">
                  Shop sale items
                  <ArrowRight size={17} aria-hidden="true" />
                </ButtonLink>
                <Link
                  href="/faq"
                  className="group inline-flex items-center gap-2 border-b-2 border-black/40 pb-1 text-sm font-bold text-black transition-colors hover:border-black"
                >
                  How pricing works
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div data-reveal className="reveal-delay-2">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-black">
                Demo promo codes · one per order
              </p>
              <ul className="mt-3 border-t-2 border-black">
                {OFFER_CODES.map((offer) => (
                  <li
                    key={offer.code}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-black/35 py-4 sm:gap-5 sm:py-5"
                  >
                    <span className="inline-flex min-w-[7.25rem] items-center justify-center border border-dashed border-black/80 bg-white/20 px-3 py-2 font-mono text-[12px] font-bold tracking-[0.08em] sm:min-w-[8.25rem] sm:text-[13px]">
                      {offer.code}
                    </span>
                    <span>
                      <span className="block font-display text-[22px] font-extrabold leading-none tracking-[-0.025em] sm:text-[28px]">
                        {offer.title}
                      </span>
                      <span className="mt-1.5 block text-[12.5px] font-semibold leading-snug text-black sm:text-[13px]">
                        {offer.note}
                      </span>
                    </span>
                    <ArrowUpRight size={20} className="text-black" aria-hidden="true" />
                  </li>
                ))}
              </ul>
              <p className="mt-4 max-w-lg text-[11.5px] font-medium leading-relaxed text-black">
                Demo promo codes. Discounts apply to merchandise before tax; free standard shipping
                unlocks after discounts at $250.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <SectionMarker index="04" label="Specialist brands" />
              <h2 className="type-condensed mt-4 text-[clamp(2.8rem,5.3vw,4.8rem)] uppercase leading-[0.88] text-navy-950">
                Eight brands.
                <br />
                One trusted bench.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                Each VoltEdge house brand owns one slice of the electrical system, so every product is
                backed by focused engineering and clear documentation.
              </p>
              <Link href="/brands" className="text-link group mt-5">
                Meet the brands
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ul className="mt-10 border-t border-slate-300">
            {BRANDS.map((brand, index) => {
              const count = brandCounts[brand.slug] ?? 0;
              return (
                <li key={brand.slug}>
                  <Link
                    href={`/shop?brand=${brand.slug}`}
                    className="group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-l-[3px] border-slate-300 border-l-transparent px-2 py-4 transition-colors duration-200 hover:border-l-amber-500 hover:bg-navy-950 hover:text-white focus-visible:bg-navy-950 focus-visible:text-white sm:grid-cols-[2.5rem_minmax(0,1.25fr)_minmax(0,1fr)_5.5rem_2rem] sm:gap-5 sm:px-4 lg:py-5"
                  >
                    <span className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-amber-700 transition-colors group-hover:text-amber-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[19px] font-extrabold leading-none tracking-[-0.025em] text-navy-950 transition-colors group-hover:text-white sm:text-[24px] lg:text-[28px]">
                        {brand.name}
                      </span>
                      <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 transition-colors group-hover:text-slate-300 md:hidden">
                        {brand.focus}
                      </span>
                    </span>
                    <span className="hidden text-[12.5px] leading-relaxed text-slate-600 transition-colors group-hover:text-slate-200 md:block">
                      {brand.focus}
                    </span>
                    <span className="hidden text-right font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500 transition-colors group-hover:text-slate-300 sm:block">
                      {count} {count === 1 ? "product" : "products"}
                    </span>
                    <span className="inline-flex size-8 items-center justify-center border border-slate-300 text-slate-600 transition-colors group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-navy-950 sm:size-9">
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="relative min-w-0 lg:col-span-6 xl:col-span-7" data-reveal-media>
            <div className="relative w-full max-w-[560px] pb-12 sm:pb-14 lg:max-w-none">
              <div className="relative aspect-[4/5] w-[76%] overflow-hidden border border-slate-300 bg-slate-100">
                <Image
                  src="/images/editorial/about-engineer.jpg"
                  alt="Electrical engineer inspecting wiring inside an industrial control cabinet"
                  fill
                  sizes="(min-width: 1024px) 36vw, 76vw"
                  className="object-cover"
                />
                <span className="absolute bottom-0 left-0 bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-navy-950">
                  Spec desk / 01
                </span>
              </div>
              <div className="absolute bottom-0 right-0 aspect-[4/5] w-[46%] max-w-[250px] overflow-hidden border-[8px] border-white bg-slate-100 shadow-float sm:border-[10px]">
                <Image
                  src="/images/editorial/about-field.jpg"
                  alt="Electrician checking a distribution board with a clamp meter"
                  fill
                  sizes="(min-width: 1024px) 22vw, 46vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute right-0 top-5 w-[38%] max-w-[200px] border-t-[3px] border-black bg-amber-500 p-4 text-black shadow-card sm:p-5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]">A–01</span>
                <p className="type-condensed mt-2 text-[clamp(1.25rem,2vw,1.8rem)] leading-[0.95]">
                  Made to be specified.
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6 xl:col-span-5" data-reveal>
            <SectionMarker index="05" label="Inside the demo" />
            <h2 className="type-condensed mt-4 text-[clamp(2.8rem,4.8vw,4.5rem)] uppercase leading-[0.88] text-navy-950">
              Built like a product, not a template.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600">
              VoltEdge is a portfolio demonstration of a complete electrical-supply storefront: clear
              product data, dependable pricing logic and a checkout that explains itself. Everything
              works end to end — entirely in your browser.
            </p>

            <ul className="mt-7 border-t border-slate-200">
              {DEMO_PRINCIPLES.map((principle, index) => (
                <li key={principle.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 border-b border-slate-200 py-4">
                  <span className="pt-0.5 font-mono text-[10.5px] font-bold text-amber-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-display text-[15px] font-bold tracking-[-0.01em] text-navy-950">
                      {principle.title}
                    </span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-slate-600">
                      {principle.description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ButtonLink href="/about" variant="secondary">
                How the demo works
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Check size={14} className="text-emerald-700" aria-hidden="true" />
                No sign-up required to browse
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <SectionMarker index="06" label="Just landed" />
              <h2 className="type-condensed mt-4 text-[clamp(2.8rem,5.4vw,4.9rem)] uppercase leading-[0.88] text-navy-950">
                Fresh off
                <br />
                the spec sheet.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                The newest additions to the VoltEdge line card — from high-output lamps to smart
                controls and hybrid power.
              </p>
              <Link href="/shop?sort=newest" className="text-link group mt-5">
                See all new arrivals
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product, index) => (
              <div
                key={product.id}
                data-reveal
                className={cn("h-full", `reveal-delay-${(index % 4) + 1}`)}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div data-reveal>
            <SectionMarker index="07" label="Good to know" />
            <h2 className="type-condensed mt-4 text-[clamp(2.8rem,5vw,4.6rem)] uppercase leading-[0.88] text-navy-950">
              Questions,
              <br />
              answered plainly.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-600">
              Shipping, promo codes, compatibility and how the demo stores your data — no fine print.
            </p>

            <div className="mt-7 border-t border-slate-300">
              {homeFaqs.map((faq) => (
                <details key={faq.question} className="group border-b border-slate-200 py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3.5 font-display text-[15px] font-bold leading-snug tracking-[-0.01em] text-navy-950 [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex size-7 shrink-0 items-center justify-center border border-slate-300 text-slate-600 transition-colors group-open:border-amber-500 group-open:bg-amber-500 group-open:text-navy-950">
                      <Plus size={15} className="transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-3 pr-10 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>

            <div className="mt-6">
              <Link href="/faq" className="text-link group">
                Read all FAQs
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            className="relative self-start overflow-hidden border-t-[4px] border-amber-500 bg-navy-950 p-6 text-white sm:p-9 lg:p-10"
            data-reveal
          >
            <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex size-11 items-center justify-center bg-amber-500 text-navy-950">
                  <Zap size={21} aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Dispatch / monthly
                </span>
              </div>
              <p className="eyebrow mt-7 text-amber-400">The VoltEdge brief</p>
              <h2 className="type-condensed mt-3 text-[clamp(2.3rem,4vw,3.5rem)] uppercase leading-[0.9] text-white">
                Good specs.
                <br />
                Better projects.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                One short dispatch a month: new arrivals, promo codes and practical spec notes for your
                next install. Demo form — nothing is sent or stored.
              </p>
              <NewsletterForm className="mt-7" />
              <div className="mt-6 flex flex-wrap gap-2">
                {["Monthly", "No spam", "Unsubscribe anytime"].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex border border-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.09em] text-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
