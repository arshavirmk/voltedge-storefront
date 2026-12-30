import {
  ArrowRight,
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
import { Badge } from "@/components/ui/badge";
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

export default function AboutPage() {
  const productCount = SEED_PRODUCTS.length;
  const categoryCount = CATEGORIES.length;
  const brandCount = BRANDS.length;
  const cheapestPrice = SEED_PRODUCTS.reduce(
    (min, product) => Math.min(min, product.priceCents),
    Number.POSITIVE_INFINITY,
  );

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70"
          aria-hidden="true"
        />
        <div className="container-page relative py-8 sm:py-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="eyebrow text-amber-600">
                <span className="font-mono text-[10px] font-bold text-slate-500">About</span>
                Fictional brand · real storefront
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-navy-950 sm:text-5xl">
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
                <ButtonLink href="/shop" variant="secondary">
                  Browse the catalog
                  <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="#demo" variant="outline">
                  How this demo works
                </ButtonLink>
              </div>
              <p className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <MapPin size={14} className="text-amber-600" aria-hidden="true" />
                Seattle, WA (fictional headquarters) · United States · USD
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-xl pb-10 pl-2 sm:pb-12 sm:pl-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-slate-100 shadow-float">
                <Image
                  src="/images/editorial/about-engineer.jpg"
                  alt="Engineer in high-visibility clothing reviewing an electrical control panel"
                  fill
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute left-4 top-4">
                  <Badge tone="dark" className="border-white/20 bg-navy-950/75 text-white backdrop-blur-sm">
                    <Zap size={12} className="text-amber-400" aria-hidden="true" />
                    Electrical supply demo
                  </Badge>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 hidden w-36 overflow-hidden rounded-2xl border-4 border-white bg-slate-100 shadow-float sm:block sm:w-44">
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src="/images/editorial/about-field.jpg"
                    alt="Electrician checking a distribution board with a clamp meter"
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="absolute bottom-0 right-0 hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card sm:block">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Demo line card
                </p>
                <p className="mt-0.5 font-display text-sm font-extrabold text-navy-950">
                  {productCount} products · {categoryCount} categories · {brandCount} brands
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow text-amber-600">The VoltEdge story (illustrative)</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
              A fictional specialist with a real point of view.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              We wrote VoltEdge around a simple idea: the best electrical supplier is the one that
              helps you specify correctly the first time. That shaped the catalog structure, the
              product copy and the way pricing is presented.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-navy-950 text-amber-400">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-extrabold tracking-[-0.02em] text-navy-950">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-amber-600">The range</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-navy-950 sm:text-4xl">
                Seven categories, one complete storefront.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                From the DIN-rail breaker at the start of a circuit to the LED lamp at the end of it —
                plus the cable, tools and boards in between. Prices start at{" "}
                {formatCurrency(Number.isFinite(cheapestPrice) ? cheapestPrice : 0)}.
              </p>
            </div>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-bold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-[6px] transition hover:decoration-navy-900"
            >
              Shop everything
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category, index) => {
              const count = SEED_PRODUCTS.filter(
                (product) => product.category === category.slug,
              ).length;
              return (
                <li
                  key={category.slug}
                  className={cn(index === 0 && "sm:col-span-2")}
                >
                  <Link
                    href={`/categories/${category.slug}`}
                    className={cn(
                      "group relative block overflow-hidden rounded-2xl bg-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500",
                      index === 0
                        ? "aspect-[16/9] sm:aspect-[16/7] lg:aspect-auto lg:h-full lg:min-h-[220px]"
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
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/25 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="font-display text-base font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-lg">
                        {category.name}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-300">
                        {count} {count === 1 ? "product" : "products"}
                      </p>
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
        className="relative scroll-mt-24 overflow-hidden bg-navy-950 py-16 text-white sm:py-20"
      >
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="absolute -left-24 top-10 size-72 rounded-full bg-amber-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-page relative">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-14">
            <div>
              <p className="eyebrow text-amber-400">How this demo works</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl">
                A working storefront, with nothing hidden behind the counter.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Every page is rendered from the same typed catalog and pricing engine. The only
                difference between the seed data and your session is that your changes — cart lines,
                new orders, new accounts, admin edits — live in this browser&rsquo;s{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-amber-300">
                  localStorage
                </code>{" "}
                under{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-amber-300">
                  voltedge-demo-v1
                </code>
                . Nothing is sent to a server, and no real payment, email or shipment ever happens.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Public pages, metadata, structured data and the sitemap stay tied to the seed catalog,
                so search engines see stable canonical content while you experiment.
              </p>

              <ul className="mt-7 space-y-3">
                {DEMO_PRINCIPLES.map((principle, index) => (
                  <li key={principle.title} className="flex gap-3.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-mono text-[10px] font-extrabold text-amber-300">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-white">{principle.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-300">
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

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                    <CircleCheck size={17} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-extrabold tracking-[-0.02em]">
                    What is real
                  </h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {REAL_ITEMS.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-200">
                      <CircleCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                    <Info size={17} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-extrabold tracking-[-0.02em]">
                    What is simulated
                  </h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {SIMULATED_ITEMS.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-200">
                      <Info
                        size={15}
                        className="mt-0.5 shrink-0 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Built with
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {STACK.map((item) => (
                    <li key={item}>
                      <Badge tone="dark" className="border-white/15 bg-white/5 text-slate-200">
                        {item}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                  Demo credentials for the customer and admin accounts are published on the{" "}
                  <Link
                    href="/sign-in"
                    className="font-bold text-amber-300 underline underline-offset-4 hover:text-amber-200"
                  >
                    sign-in
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/admin/sign-in"
                    className="font-bold text-amber-300 underline underline-offset-4 hover:text-amber-200"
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

      <section className="bg-white py-14 sm:py-16">
        <div className="container-page">
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Demo products", value: String(productCount), note: "Across 7 categories" },
              { label: "Specialist brands", value: String(brandCount), note: "Each with a clear focus" },
              { label: "Promo codes", value: String(DISCOUNT_CODES.length), note: "One per order" },
              {
                label: "Servers required",
                value: "0",
                note: "Everything runs in your browser",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-canvas p-5"
              >
                <dt className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-extrabold tracking-[-0.04em] text-navy-950">
                  {stat.value}
                </dd>
                <dd className="mt-1 text-xs text-slate-500">{stat.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pb-20 pt-2 sm:pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-navy-950 p-8 text-white sm:p-10">
            <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow text-amber-400">See it in action</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-3xl">
                  Ready to put the storefront through its paces?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Build a cart, test a promo code, place a demo order and then manage it from the admin
                  dashboard. Resetting the demo is always one click away.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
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
        </div>
      </section>
    </>
  );
}
