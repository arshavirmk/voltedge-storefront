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
import type { ReactNode } from "react";
import { ConfiguratorWorkbench } from "@/components/configurator/configurator-section";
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
    description: "Ratings, standards and package contents stated upfront.",
  },
  {
    icon: Truck,
    title: "Free shipping over $250",
    description: "Standard ground is free once discounted merchandise hits $250.",
  },
  {
    icon: RotateCcw,
    title: "30-day demo returns",
    description: "Unused items, straightforward process. Illustrative policy only.",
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

const CATEGORY_CARD_ORDER = [
  "circuit-protection",
  "power-distribution",
  "electrical-tools",
  "industrial-electrical-equipment",
  "cables-wires",
  "lighting-led",
  "switches-sockets",
];

const CATEGORY_CARD_CLASS: Record<string, string> = {
  "circuit-protection":
    "sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[360px] sm:min-h-[420px] lg:min-h-0",
  "power-distribution": "sm:col-span-1 lg:col-span-3 min-h-[240px]",
  "electrical-tools": "sm:col-span-1 lg:col-span-3 min-h-[240px]",
  "industrial-electrical-equipment": "sm:col-span-1 lg:col-span-3 min-h-[240px]",
  "cables-wires": "sm:col-span-1 lg:col-span-3 min-h-[240px]",
  "lighting-led": "sm:col-span-2 lg:col-span-6 min-h-[240px] lg:min-h-0",
  "switches-sockets": "sm:col-span-2 lg:col-span-6 min-h-[240px] lg:min-h-0",
};

function Eyebrow({
  index,
  children,
  tone = "light",
}: {
  index: string;
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <p className={cn("eyebrow", tone === "light" ? "text-volt-deep" : "text-aqua")}>
      <span
        className={cn(
          "inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-semibold leading-none",
          tone === "light" ? "bg-volt text-white" : "bg-aqua text-ink",
        )}
      >
        {index}
      </span>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={cn("h-px w-7", tone === "light" ? "bg-slate-300" : "bg-white/25")}
      />
    </p>
  );
}

export default function HomePage() {
  const featuredProducts = getFeaturedProducts(SEED_PRODUCTS, 4);
  const newArrivals = getNewArrivals(SEED_PRODUCTS, 4);
  const categoryCounts = getCategoryCounts(SEED_PRODUCTS);
  const brandCounts = getBrandCounts(SEED_PRODUCTS);
  const orderedCategories = [...CATEGORIES].sort(
    (a, b) => CATEGORY_CARD_ORDER.indexOf(a.slug) - CATEGORY_CARD_ORDER.indexOf(b.slug),
  );
  const homeFaqs = FAQ_HOME_QUESTIONS.map((question) =>
    FAQ_ITEMS.find((item) => item.question === question),
  ).filter((item): item is FaqItem => Boolean(item));

  return (
    <>
      <JsonLd data={homeJsonLd()} />

      <section className="relative overflow-hidden border-b border-line bg-mist">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 top-0 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.14),transparent_66%)]"
          aria-hidden="true"
        />
        <div className="container-page relative py-9 sm:py-12 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-12">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-7">
              <div className="hero-fade flex flex-wrap items-center justify-between gap-3 border-b border-ink/12 pb-4 text-slate-600">
                <p className="eyebrow text-volt-deep">
                  <span className="relative flex size-2" aria-hidden="true">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-volt opacity-50" />
                    <span className="relative inline-flex size-2 rounded-full bg-volt" />
                  </span>
                  Electrical supply / spec-first
                </p>
                <p className="tech-label text-slate-500">Line card · 2026</p>
              </div>

              <h1 className="type-condensed mt-7 text-[clamp(3.7rem,8vw,7.8rem)] leading-[0.85] tracking-[-0.055em] text-ink sm:mt-8">
                <span className="hero-line">
                  <span>The current</span>
                </span>
                <span className="hero-line">
                  <span className="text-volt">standard.</span>
                </span>
              </h1>

              <p className="hero-fade delay-2 mt-7 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
                From branch-circuit breakers to hybrid inverters, VoltEdge stocks the components
                contractors and maintenance teams rely on — with specs upfront, honest imagery and no
                guesswork.
              </p>

              <div className="hero-fade delay-3 mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
                <ButtonLink href="/shop" size="lg">
                  Shop the catalog
                  <ArrowRight size={17} aria-hidden="true" />
                </ButtonLink>
                <Link
                  href="#configurator"
                  className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-5 py-3 text-sm font-semibold text-ink backdrop-blur transition-colors hover:border-volt hover:text-volt-deep"
                >
                  Try the 3D workbench
                  <ArrowRight
                    size={15}
                    className="rotate-90 transition-transform group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <dl className="hero-fade delay-4 mt-10 grid max-w-xl grid-cols-3 border-t border-ink/15 pt-5">
                {[
                  { label: "Curated products", value: String(SEED_PRODUCTS.length) },
                  { label: "Categories", value: String(CATEGORIES.length) },
                  { label: "Specialist brands", value: String(BRANDS.length) },
                ].map((stat, index) => (
                  <div
                    key={stat.label}
                    className={cn("pr-3", index > 0 && "border-l border-ink/10 pl-4 sm:pl-6")}
                  >
                    <dd className="type-condensed text-[2.3rem] leading-none text-ink sm:text-[2.8rem]">
                      {stat.value}
                    </dd>
                    <dt className="mt-2 text-[10px] font-semibold uppercase leading-snug tracking-[0.1em] text-slate-500 sm:text-[11px]">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hero-fade delay-2 relative min-w-0 lg:col-span-5">
              <div className="relative mx-auto h-full min-h-[420px] max-w-[560px] overflow-hidden rounded-[28px] border border-white/70 bg-ink shadow-[0_36px_80px_-38px_rgba(14,34,56,0.65)] lg:max-h-[620px]">
                <Image
                  src="/images/editorial/hero.jpg"
                  alt="Electrician testing a DIN-rail circuit breaker inside a distribution panel"
                  fill
                  priority
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="hero-media object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0a1b30]/82 via-[#0a1b30]/8 to-transparent"
                  aria-hidden="true"
                />

                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 font-mono text-[9.5px] font-semibold uppercase leading-none tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                  <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                  Field-ready components
                </div>

                <div className="absolute right-4 top-4 hidden items-center gap-2 rounded-2xl border border-white/20 bg-ink/55 px-3 py-2.5 text-white backdrop-blur-md sm:flex">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-aqua/20 text-aqua">
                    <Zap size={16} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                      System view
                    </span>
                    <span className="block text-xs font-semibold">Service → final circuit</span>
                  </span>
                </div>

                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-white/95 p-4 text-ink shadow-lg backdrop-blur sm:inset-x-5 sm:bottom-5 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-volt-deep">
                        Featured this week
                      </p>
                      <p className="mt-1.5 font-display text-[17px] font-semibold leading-snug tracking-[-0.025em] text-ink sm:text-[19px]">
                        VX-820 Digital Multimeter, 600V CAT III
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        4,000-count true-RMS · NCV detection ·{" "}
                        <span className="font-semibold text-ink">$79.00</span>
                      </p>
                    </div>
                    <Link
                      href="/product/vx-820-digital-multimeter"
                      aria-label="View VX-820 Digital Multimeter"
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-volt text-white transition-colors hover:bg-ink"
                    >
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
              <div className="mx-auto mt-4 flex max-w-[560px] items-center justify-between gap-3 px-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-slate-500">
                <span>Panel photography / field use</span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
                  {SEED_PRODUCTS.length} SKUs live
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Why shop with VoltEdge" className="border-b border-line bg-white">
        <ul className="container-page grid grid-cols-1 gap-x-8 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:py-7">
          {TRUST_POINTS.map((point, index) => (
            <li
              key={point.title}
              className={cn(
                "flex items-start gap-3.5",
                index > 0 && "lg:border-l lg:border-line lg:pl-6",
              )}
            >
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-mist text-volt-deep">
                <point.icon size={17} aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-ink font-mono text-[7px] font-semibold text-white">
                  {index + 1}
                </span>
              </span>
              <span>
                <span className="block text-sm font-semibold tracking-[-0.01em] text-ink">{point.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                  {point.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="configurator"
        className="relative scroll-mt-28 overflow-hidden bg-ink text-white"
      >
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-20 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.3),transparent_67%)]"
          aria-hidden="true"
        />
        <div className="container-page relative py-16 lg:py-24">
          <div className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <Eyebrow index="01" tone="dark">
                Interactive workbench
              </Eyebrow>
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5.4vw,5rem)] leading-[0.9] text-white">
                Build the board
                <br />
                <span className="text-aqua">before it hits the wall.</span>
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-lg text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                A hands-on look at a 12-way demonstration board. Orbit the 3D workbench, add components
                from the tray, pick an exact bay, switch the schematic view or change the enclosure
                finish.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-slate-300">
                <li className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                  Drag to rotate
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
                  Click to place
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                  Keyboard friendly
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-9 lg:mt-12" data-reveal>
            <ConfiguratorWorkbench />
          </div>
        </div>
      </section>

      <section id="categories" className="section-pad relative scroll-mt-28 overflow-hidden bg-mist">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <Eyebrow index="02">System directory</Eyebrow>
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5.3vw,4.9rem)] leading-[0.9] text-ink">
                Start at the source.
                <br />
                Work through the system.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
                Seven focused collections covering the full path from the service entrance to the final
                fixture. Every listing carries the ratings, dimensions and package details you need to
                plan the next install.
              </p>
              <Link href="/shop" className="text-link group mt-5">
                Browse all {SEED_PRODUCTS.length} products
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[232px] lg:grid-cols-12">
            {orderedCategories.map((category, index) => {
              const count = categoryCounts[category.slug] ?? 0;
              const startingPrice = getCategoryStartingPrice(SEED_PRODUCTS, category.slug);
              const isFeature = category.slug === "circuit-protection";
              const isWide = category.slug === "lighting-led" || category.slug === "switches-sockets";
              return (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  data-reveal
                  className={cn(
                    "group relative flex flex-col justify-end overflow-hidden rounded-[24px] border border-white/10 bg-ink p-5 text-white shadow-[0_18px_40px_-28px_rgba(14,34,56,0.55)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(14,34,56,0.65)] sm:p-6",
                    CATEGORY_CARD_CLASS[category.slug] ?? "lg:col-span-3 min-h-[240px]",
                  )}
                >
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes={
                      isFeature || isWide
                        ? "(min-width: 1024px) 50vw, 100vw"
                        : "(min-width: 1024px) 25vw, 50vw"
                    }
                    className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#07172b] via-[#07172b]/48 to-[#07172b]/5"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-0 bg-volt/0 transition-colors duration-500 group-hover:bg-volt/10"
                    aria-hidden="true"
                  />

                  <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-ink/65 px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-md">
                      <span className="text-aqua">C{String(index + 1).padStart(2, "0")}</span>
                      {count} {count === 1 ? "product" : "products"}
                    </span>
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-md transition-colors duration-300 group-hover:bg-volt group-hover:text-white">
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="relative">
                    {isFeature ? (
                      <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-ink">
                        Core system
                      </span>
                    ) : null}
                    <h3
                      className={cn(
                        "font-display font-semibold leading-[0.96] tracking-[-0.045em] text-white",
                        isFeature
                          ? "max-w-[12ch] text-[2.25rem] sm:text-[3.1rem] lg:text-[3.4rem]"
                          : isWide
                            ? "text-[1.75rem] sm:text-[2rem]"
                            : "text-[1.5rem] sm:text-[1.65rem]",
                      )}
                    >
                      {isFeature ? category.name : category.shortName}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 text-[12.5px] leading-relaxed text-slate-200",
                        isFeature ? "max-w-md" : "line-clamp-2 max-w-md",
                      )}
                    >
                      {category.tagline}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/15 pt-3 font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] text-slate-300">
                      <span>
                        {startingPrice !== null ? `From ${formatCurrency(startingPrice)}` : "View range"}
                      </span>
                      <span className="size-1 rounded-full bg-aqua" aria-hidden="true" />
                      <span>Explore category</span>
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
          <div className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <Eyebrow index="03">Crew picks</Eyebrow>
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5.4vw,4.9rem)] leading-[0.9] text-ink">
                Built to be
                <br />
                reached for.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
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

      <section className="relative overflow-hidden border-y border-line bg-[#eaf1f7]">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="relative mx-auto w-full min-w-0 max-w-[560px] pb-10 pr-2 sm:pr-6 lg:col-span-6 lg:max-w-none xl:col-span-6" data-reveal-media>
            <div className="relative ml-auto aspect-[4/5] w-[82%] overflow-hidden rounded-[28px] border border-white bg-slate-200 shadow-[0_28px_60px_-36px_rgba(14,34,56,0.5)]">
              <Image
                src="/images/editorial/about-engineer.jpg"
                alt="Electrical engineer inspecting wiring inside an industrial control cabinet"
                fill
                sizes="(min-width: 1024px) 38vw, 82vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-0 left-0 aspect-[4/5] w-[44%] max-w-[230px] overflow-hidden rounded-[22px] border-[6px] border-white bg-slate-200 shadow-float sm:border-[8px]">
              <Image
                src="/images/editorial/about-field.jpg"
                alt="Electrician checking a distribution board with a clamp meter"
                fill
                sizes="(min-width: 1024px) 20vw, 44vw"
                className="object-cover"
              />
            </div>
            <div className="absolute right-0 top-6 w-[44%] max-w-[210px] rounded-2xl bg-volt p-4 text-white shadow-blue sm:p-5">
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
                A–01 / Spec desk
              </span>
              <p className="mt-2 font-display text-[clamp(1.15rem,2vw,1.55rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
                Made to be specified.
              </p>
            </div>
            <div className="absolute bottom-[5.5rem] left-[38%] hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-ink shadow-card sm:flex">
              <span className="size-1.5 rounded-full bg-aqua" aria-hidden="true" />
              Real components. Real photos.
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6" data-reveal>
            <Eyebrow index="04">Inside the build</Eyebrow>
            <h2 className="type-condensed mt-5 text-[clamp(2.8rem,4.8vw,4.5rem)] leading-[0.9] text-ink">
              Built like a product,
              <br />
              not a template.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              VoltEdge is a portfolio demonstration of a complete electrical-supply storefront: clear
              product data, dependable pricing logic and a checkout that explains itself. Everything
              works end to end — entirely in your browser.
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {DEMO_PRINCIPLES.map((principle, index) => (
                <li
                  key={principle.title}
                  className="rounded-2xl border border-line bg-white/80 p-4 backdrop-blur-sm"
                >
                  <span className="index-tag">{String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-3 font-display text-[15px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                    {principle.title}
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                    {principle.description}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ButtonLink href="/about" variant="primary">
                How the demo works
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Check size={14} className="text-volt-deep" aria-hidden="true" />
                No sign-up required to browse
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-volt-deep text-white">
        <div
          className="diagonal-lines pointer-events-none absolute inset-y-0 right-0 hidden w-[24%] opacity-20 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-28 bottom-0 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(82,217,232,0.24),transparent_68%)]"
          aria-hidden="true"
        />
        <div className="container-page relative grid gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow text-blue-100">
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-lime px-1.5 font-mono text-[10px] font-semibold text-ink">
                05
              </span>
              Trade offers
              <span className="h-px w-7 bg-white/25" aria-hidden="true" />
            </p>
            <h2 className="type-condensed mt-5 text-[clamp(3.1rem,6vw,5.6rem)] leading-[0.86] text-white">
              Three ways
              <br />
              to save.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-blue-50">
              Combine catalog sale prices with one demo promo code at cart or checkout. One code per
              order — pick the one that works hardest for your basket.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href="/shop?availability=on_sale" variant="light" size="lg">
                Shop sale items
                <ArrowRight size={17} aria-hidden="true" />
              </ButtonLink>
              <Link
                href="/faq"
                className="group inline-flex items-center gap-2 rounded-sm border-b border-white/40 pb-1 text-sm font-semibold text-white transition-colors hover:border-white"
              >
                How pricing works
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7" data-reveal>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-blue-100">
              Demo promo codes · one per order
            </p>
            <ul className="mt-3 border-t border-white/30">
              {OFFER_CODES.map((offer, index) => (
                <li
                  key={offer.code}
                  className="group grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/20 py-4 sm:gap-5 sm:py-5"
                >
                  <span className="font-mono text-[10px] font-semibold text-blue-100">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex min-w-[6.8rem] items-center justify-center rounded-xl border border-dashed border-white/45 bg-white/10 px-3 py-2 font-mono text-[11.5px] font-semibold tracking-[0.07em] text-white transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink sm:min-w-[8.1rem] sm:text-[12.5px]">
                    {offer.code}
                  </span>
                  <span>
                    <span className="block font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-white sm:text-[28px]">
                      {offer.title}
                    </span>
                    <span className="mt-1.5 block text-[12px] font-medium leading-snug text-blue-100 sm:text-[13px]">
                      {offer.note}
                    </span>
                  </span>
                  <span className="inline-flex size-8 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-volt-deep">
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-xl text-[11.5px] leading-relaxed text-blue-100">
              Demo promo codes. Discounts apply to merchandise before tax; free standard shipping
              unlocks after discounts at $250.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4" data-reveal>
            <div className="lg:sticky lg:top-32">
              <Eyebrow index="06">Specialist brands</Eyebrow>
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,4.7vw,4.4rem)] leading-[0.9] text-ink">
                Eight brands.
                <br />
                One trusted bench.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
                Each VoltEdge house brand owns one slice of the electrical system, so every product is
                backed by focused engineering and clear documentation.
              </p>
              <Link href="/brands" className="text-link group mt-5">
                Meet the brands
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-8" data-reveal>
            <ul className="grid gap-px overflow-hidden rounded-[26px] border border-line bg-line sm:grid-cols-2">
              {BRANDS.map((brand, index) => {
                const count = brandCounts[brand.slug] ?? 0;
                return (
                  <li key={brand.slug} className="bg-white">
                    <Link
                      href={`/shop?brand=${brand.slug}`}
                      className="group flex h-full flex-col justify-between gap-6 p-5 transition-colors hover:bg-mist sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-volt-deep">
                          B/{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="inline-flex size-8 items-center justify-center rounded-full border border-line text-slate-600 transition-colors group-hover:border-volt group-hover:bg-volt group-hover:text-white">
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </span>
                      </div>
                      <div>
                        <p className="font-display text-[22px] font-semibold leading-none tracking-[-0.035em] text-ink transition-colors group-hover:text-volt-deep sm:text-[25px]">
                          {brand.name}
                        </p>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">{brand.focus}</p>
                      </div>
                      <p className="border-t border-line pt-3 font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] text-slate-500">
                        {count} {count === 1 ? "product" : "products"} in the line card
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-pad bg-mist">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-14">
            <div data-reveal>
              <Eyebrow index="07">Just landed</Eyebrow>
              <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5.4vw,4.9rem)] leading-[0.9] text-ink">
                Fresh off
                <br />
                the spec sheet.
              </h2>
            </div>
            <div data-reveal className="reveal-delay-1 lg:pb-1">
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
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
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7" data-reveal>
            <Eyebrow index="08">Good to know</Eyebrow>
            <h2 className="type-condensed mt-5 text-[clamp(2.8rem,5vw,4.6rem)] leading-[0.9] text-ink">
              Questions,
              <br />
              answered plainly.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-600">
              Shipping, promo codes, compatibility and how the demo stores your data — no fine print.
            </p>

            <div className="mt-7 border-t border-line">
              {homeFaqs.map((faq) => (
                <details key={faq.question} className="group border-b border-line py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3.5 font-display text-[15px] font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors hover:text-volt-deep [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-mist text-slate-600 transition-colors group-open:border-volt group-open:bg-volt group-open:text-white">
                      <Plus
                        size={15}
                        className="transition-transform duration-200 group-open:rotate-45"
                        aria-hidden="true"
                      />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-4 pr-10 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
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

          <div className="lg:col-span-5" data-reveal>
            <div className="relative self-start overflow-hidden rounded-[28px] bg-ink p-6 text-white shadow-float sm:p-9 lg:p-10">
              <div
                className="blueprint-grid pointer-events-none absolute inset-0 opacity-75"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(82,217,232,0.25),transparent_68%)]"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-lime text-ink">
                    <Zap size={22} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                    Dispatch / monthly
                  </span>
                </div>
                <p className="eyebrow mt-7 text-aqua">The VoltEdge brief</p>
                <h2 className="type-condensed mt-3 text-[clamp(2.3rem,4vw,3.5rem)] leading-[0.9] text-white">
                  Good specs.
                  <br />
                  Better projects.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                  One short dispatch a month: new arrivals, promo codes and practical spec notes for
                  your next install. Demo form — nothing is sent or stored.
                </p>
                <NewsletterForm className="mt-7" />
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Monthly", "No spam", "Unsubscribe anytime"].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[9px] font-medium uppercase leading-none tracking-[0.08em] text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
