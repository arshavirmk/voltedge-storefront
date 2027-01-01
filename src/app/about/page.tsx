import {
  ArrowRight,
  ArrowUpRight,
  CircleCheck,
  Info,
  MapPin,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { BRANDS } from "@/data/brands";
import { CATEGORIES } from "@/data/categories";
import { DEMO_PRINCIPLES } from "@/data/content";
import { SEED_PRODUCTS } from "@/data/products";
import { formatCurrency } from "@/lib/format";
import { breadcrumbJsonLd } from "@/lib/json-ld";
import { DISCOUNT_CODES } from "@/lib/pricing";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Meet VoltEdge: a fictional electrical supply brand built as a full-stack storefront demo. See what the range covers and exactly how the local-only demo works.";

export const metadata: Metadata = buildPageMetadata({
  title: "About VoltEdge",
  description: DESCRIPTION,
  path: "/about",
});

const PILLARS: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: ShieldCheck,
    title: "Specs before sales copy",
    body: "Every listing leads with the ratings, materials, dimensions and installation details a working electrician or buyer actually needs — then the story.",
  },
  {
    icon: Truck,
    title: "Organised like a trade counter",
    body: "Seven practical categories, from circuit protection to power distribution, mirror how an electrical wholesaler is laid out so you can find the right part fast.",
  },
  {
    icon: Info,
    title: "Honest about being a demo",
    body: "VoltEdge is invented for this portfolio piece. The brand, products, prices, reviews and policies are illustrative — the working storefront code is real.",
  },
];

const REAL_ITEMS = [
  "Typed pricing, discount, shipping and order logic with unit tests",
  "A persistent browser store for cart, accounts, orders and admin edits",
  "Working search, filters, checkout, order history and admin tools",
];

const SIMULATED_ITEMS = [
  "VoltEdge itself: the brand, catalog, stock, reviews and policies",
  "Checkout: no payment details are collected and no charge is made",
  "Accounts and admin: local-only sign-in, not real authentication",
  "Fulfilment: no emails, labels, carriers or physical shipments",
];

const STACK = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS v4",
  "Zustand",
  "Zod",
  "React Hook Form",
  "Vitest",
  "Playwright",
];

function SectionMarker({
  index,
  label,
  tone = "paper",
}: {
  index: string;
  label: string;
  tone?: "paper" | "dark";
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]",
        tone === "dark" ? "text-slate-300" : "text-slate-500",
      )}
    >
      <span className={tone === "dark" ? "text-aqua" : "text-volt-deep"}>{index}</span>
      <span
        className={cn("h-px w-7", tone === "dark" ? "bg-white/20" : "bg-slate-300")}
        aria-hidden="true"
      />
      {label}
    </p>
  );
}

export default function AboutPage() {
  const productCount = SEED_PRODUCTS.length;
  const categoryCount = CATEGORIES.length;
  const brandCount = BRANDS.length;
  const cheapestPrice = SEED_PRODUCTS.reduce(
    (min, product) => Math.min(min, product.priceCents),
    Number.POSITIVE_INFINITY,
  );

  const stats = [
    { label: "Demo products", value: String(productCount), note: "Across 7 categories" },
    { label: "Specialist brands", value: String(brandCount), note: "Each with a clear focus" },
    { label: "Promo codes", value: String(DISCOUNT_CODES.length), note: "One per order" },
    { label: "Servers required", value: "0", note: "Everything runs in your browser" },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <section className="relative overflow-hidden border-b border-line bg-mist">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-75"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.12),transparent_66%)]"
          aria-hidden="true"
        />
        <div className="container-page relative py-5 sm:py-7 lg:py-9">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
            <div className="min-w-0">
              <p className="eyebrow text-volt-deep">
                <span className="h-px w-7 shrink-0 bg-slate-300" aria-hidden="true" />
                About / Fictional brand · real storefront
              </p>
              <h1 className="type-condensed mt-4 text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.92] tracking-[-0.045em] text-ink">
                Built for the people who keep the power on.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                VoltEdge is a fictional electrical supply brand created for an interactive portfolio
                demonstration. We imagined a distributor that treats contractors and maintenance teams
                the way they deserve: clear specifications, honest stock levels and a checkout that
                gets out of the way.
              </p>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Everything you can click here — browsing, filtering, the cart, discount codes, demo
                checkout, customer accounts and the admin dashboard — actually works. The brand and
                its products do not exist.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ButtonLink href="/shop" variant="primary">
                  Browse the catalog
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="#demo" variant="outline">
                  How this demo works
                </ButtonLink>
              </div>
              <p className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <MapPin size={14} className="text-volt-deep" aria-hidden="true" />
                Seattle, WA (fictional headquarters) · United States · USD
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-xl pb-12 pl-3 pr-3 sm:pb-14 sm:pl-8" data-reveal-media>
              <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white p-2.5 shadow-[0_30px_70px_-38px_rgba(14,34,56,0.5)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-ink">
                  <Image
                    src="/images/editorial/about-engineer.jpg"
                    alt="Engineer in high-visibility clothing reviewing an electrical control panel"
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                    <Zap size={12} className="text-volt-deep" aria-hidden="true" />
                    Electrical supply demo
                  </span>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 hidden w-32 overflow-hidden rounded-2xl border-[6px] border-white bg-slate-100 shadow-float sm:block sm:w-40">
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src="/images/editorial/about-field.jpg"
                    alt="Electrician checking a distribution board with a clamp meter"
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="absolute bottom-0 right-0 hidden rounded-2xl bg-ink px-4 py-3 text-white shadow-float sm:block">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-aqua">
                  Demo line card
                </p>
                <p className="mt-1 font-display text-sm font-extrabold">
                  {productCount} products · {categoryCount} categories · {brandCount} brands
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-7 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-16">
            <div data-reveal>
              <SectionMarker index="01" label="The VoltEdge story (illustrative)" />
              <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.8vw,4.4rem)] leading-[0.94] tracking-[-0.04em] text-ink">
                A fictional specialist with a real point of view.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 lg:pb-1" data-reveal>
              We wrote VoltEdge around a simple idea: the best electrical supplier is the one that
              helps you specify correctly the first time. That shaped the catalog structure, the
              product copy and the way pricing is presented.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="min-w-0 rounded-[24px] border border-line bg-canvas p-6 transition duration-300 hover:border-volt/30 hover:bg-white hover:shadow-[0_24px_55px_-42px_rgba(14,34,56,0.5)]"
                  data-reveal
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-aqua">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-volt-deep">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl" data-reveal>
              <SectionMarker index="02" label="The range" />
              <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.8vw,4.4rem)] leading-[0.94] tracking-[-0.04em] text-ink">
                Seven categories, one complete storefront.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                From the DIN-rail breaker at the start of a circuit to the LED lamp at the end of it —
                plus the cable, tools and boards in between. Prices start at{" "}
                {formatCurrency(Number.isFinite(cheapestPrice) ? cheapestPrice : 0)}.
              </p>
            </div>
            <Link href="/shop" className="text-link group shrink-0">
              Shop everything
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category, index) => {
              const count = SEED_PRODUCTS.filter(
                (product) => product.category === category.slug,
              ).length;
              return (
                <li
                  key={category.slug}
                  className={cn(
                    index === 0 && "sm:col-span-2",
                    `reveal-delay-${(index % 4) + 1}`,
                  )}
                  data-reveal
                >
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group flex h-full flex-col rounded-[24px] border border-line bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:border-volt/30 hover:shadow-[0_26px_55px_-38px_rgba(14,34,56,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                  >
                    <div
                      className={cn(
                        "relative overflow-hidden rounded-[17px] bg-ink",
                        index === 0
                          ? "aspect-[16/9] sm:aspect-[16/7]"
                          : "aspect-[4/3]",
                      )}
                    >
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        sizes={
                          index === 0
                            ? "(min-width: 1024px) 50vw, 100vw"
                            : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        }
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/95 px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex flex-1 items-end justify-between gap-3 px-2 pb-2 pt-4">
                      <div className="min-w-0">
                        <p className="font-display text-base font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-lg">
                          {category.name}
                        </p>
                        <p className="mt-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                          {count} {count === 1 ? "product" : "products"}
                        </p>
                      </div>
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-mist text-ink transition-colors group-hover:bg-volt group-hover:text-white">
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        id="demo"
        className="section-pad relative scroll-mt-28 overflow-hidden bg-ink text-white"
      >
        <div
          className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-28 top-10 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.45),transparent_66%)]"
          aria-hidden="true"
        />
        <div className="container-page relative">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-14">
            <div data-reveal>
              <SectionMarker index="03" label="How this demo works" tone="dark" />
              <h2 className="type-condensed mt-4 text-[clamp(2.5rem,4.8vw,4.4rem)] leading-[0.94] tracking-[-0.04em] text-white">
                A working storefront, with nothing hidden behind the counter.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-slate-300">
                Every page is rendered from the same typed catalog and pricing engine. The only
                difference between the seed data and your session is that your changes — cart lines,
                new orders, new accounts, admin edits — live in this browser&rsquo;s{" "}
                <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-aqua">
                  localStorage
                </code>{" "}
                under{" "}
                <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-aqua">
                  voltedge-demo-v1
                </code>
                . Nothing is sent to a server, and no real payment, email or shipment ever happens.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Public pages, metadata, structured data and the sitemap stay tied to the seed catalog,
                so search engines see stable canonical content while you experiment.
              </p>

              <ul className="mt-7 border-t border-white/15">
                {DEMO_PRINCIPLES.map((principle, index) => (
                  <li
                    key={principle.title}
                    className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 border-b border-white/15 py-4"
                  >
                    <span className="mt-0.5 flex size-6 items-center justify-center rounded-lg border border-aqua/35 font-mono text-[10px] font-semibold text-aqua">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-display text-[15px] font-bold text-white">
                        {principle.title}
                      </span>
                      <span className="mt-1 block text-[13px] leading-relaxed text-slate-300">
                        {principle.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/admin/sign-in" variant="outline-light">
                  Open the admin demo
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/faq" variant="primary">
                  Read the FAQ
                </ButtonLink>
              </div>
            </div>

            <div
              className="rounded-[28px] bg-canvas p-5 text-ink shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] sm:p-7"
              data-reveal
            >
              <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-4">
                <div>
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-volt-deep">
                    Demo facts / browser local
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-ink">
                    What is real. What is simulated.
                  </h3>
                </div>
                <span className="hidden shrink-0 rounded-full border border-line bg-white px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-600 sm:inline-flex">
                  VoltEdge / 2026
                </span>
              </div>

              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
                      <CircleCheck size={15} aria-hidden="true" />
                    </span>
                    <h4 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                      What is real
                    </h4>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {REAL_ITEMS.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-700">
                        <CircleCheck
                          size={14}
                          className="mt-0.5 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-volt text-white">
                      <Info size={15} aria-hidden="true" />
                    </span>
                    <h4 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                      What is simulated
                    </h4>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {SIMULATED_ITEMS.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-700">
                        <Info
                          size={14}
                          className="mt-0.5 shrink-0 text-volt-deep"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-ink/10 pt-5">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-slate-500">
                  Built with
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {STACK.map((item) => (
                    <li key={item}>
                      <span className="inline-flex rounded-full border border-line bg-white px-2.5 py-1.5 font-mono text-[10px] font-medium leading-none text-slate-700">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-slate-600">
                  Demo credentials for the customer and admin accounts are published on the{" "}
                  <Link
                    href="/sign-in"
                    className="font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink"
                  >
                    sign-in
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/admin/sign-in"
                    className="font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:decoration-ink"
                  >
                    admin sign-in
                  </Link>{" "}
                  pages. Please never reuse real passwords here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-page">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "py-7 sm:py-8",
                  index % 2 === 0 ? "pr-4" : "border-l border-line pl-4 sm:pl-6",
                  index < 2 && "border-b border-line lg:border-b-0",
                  index === 2 && "lg:border-l lg:border-line lg:pl-6",
                )}
              >
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {stat.label}
                </dt>
                <dd className="type-condensed mt-2 text-[2.5rem] leading-none text-ink">
                  {stat.value}
                </dd>
                <dd className="mt-2 text-xs leading-relaxed text-slate-500">{stat.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-white">
        <div
          className="diagonal-lines pointer-events-none absolute inset-y-0 right-0 hidden w-1/4 opacity-30 lg:block"
          aria-hidden="true"
        />
        <div className="container-page relative py-12 sm:py-16">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-aqua">
                <span className="h-px w-7 bg-aqua" aria-hidden="true" />
                See it in action
              </p>
              <h2 className="type-condensed mt-3 text-[clamp(2.4rem,4.5vw,4rem)] leading-[0.94] tracking-[-0.04em] text-white">
                Ready to put the storefront through its paces?
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
                Build a cart, test a promo code, place a demo order and then manage it from the admin
                dashboard. Resetting the demo is always one click away.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <ButtonLink href="/shop" variant="primary">
                Start shopping
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/brands" variant="outline-light">
                Meet the brands
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
