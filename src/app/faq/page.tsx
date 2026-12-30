import { Mail, Plus } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategory,
} from "@/data/content";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Answers to common questions about the VoltEdge demo store: ordering, promo codes, shipping estimates, product compatibility, returns and how local-only accounts and admin data work.";

export const metadata: Metadata = buildPageMetadata({
  title: "Help & FAQ",
  description: DESCRIPTION,
  path: "/faq",
});

function categoryAnchor(category: FaqCategory): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function FaqPage() {
  const groups = FAQ_CATEGORIES.map((category, index) => ({
    category,
    anchor: categoryAnchor(category),
    number: String(index + 1).padStart(2, "0"),
    items: FAQ_ITEMS.filter((item) => item.category === category),
  }));

  return (
    <>
      <JsonLd
        data={[
          faqPageJsonLd(FAQ_ITEMS),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
        ]}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70"
          aria-hidden="true"
        />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Help & FAQ" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] font-bold text-slate-500">Support</span>
              {FAQ_ITEMS.length} answers · demo store
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-navy-950 sm:text-[2.6rem]">
              Help &amp; FAQ
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              Shipping estimates, promo codes, product compatibility and exactly what happens to your
              data in this demo — answered without fine print. VoltEdge is a fictional store, so
              every policy here is illustrative.
            </p>

            <nav aria-label="FAQ categories" className="mt-6 flex flex-wrap gap-2">
              {groups.map((group) => (
                <a
                  key={group.anchor}
                  href={`#${group.anchor}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-navy-300 hover:text-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                >
                  {group.category}
                  <span className="tabular-nums text-slate-500">{group.items.length}</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-10 sm:pb-24">
        <div className="container-page max-w-4xl">
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.anchor} id={group.anchor} className="scroll-mt-28">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-bold text-amber-600">{group.number}</span>
                  <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950 sm:text-[1.7rem]">
                    {group.category}
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {group.items.length} {group.items.length === 1 ? "question" : "questions"}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {group.items.map((item) => (
                    <details key={item.question} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[15px] font-bold leading-snug text-navy-950 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-500 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <Plus
                          size={18}
                          className="shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-45 group-open:text-navy-950"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="px-5 pb-5 pr-10 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pr-14">
                        <p>{item.answer}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="mt-14 rounded-[28px] border border-slate-200 bg-white p-7 shadow-card sm:p-9">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-lg">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-navy-950 text-amber-400">
                  <Mail size={20} aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                  Still stuck? Talk to a human (well, a demo one).
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Email{" "}
                  <span className="font-semibold text-navy-950">support@voltedge.example</span> — it is
                  a fictional address created for this project and is not monitored. For policy
                  details, the shipping and returns page has the full illustrative text.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
                <ButtonLink href="/shipping-returns" variant="secondary">
                  Shipping &amp; returns policy
                </ButtonLink>
                <ButtonLink href="/about#demo" variant="outline">
                  How the demo works
                </ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
