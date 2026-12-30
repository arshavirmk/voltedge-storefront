import { Mail, Plus } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Help & FAQ" }]}
        label={`Support / ${FAQ_ITEMS.length} answers · demo store`}
        title="Help & FAQ"
        description="Shipping estimates, promo codes, product compatibility and exactly what happens to your data in this demo — answered without fine print. VoltEdge is a fictional store, so every policy here is illustrative."
        size="lg"
        titleTransform="normal"
      />

      <section className="border-b border-slate-200 bg-navy-950 text-white">
        <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Jump to
          </span>
          <nav aria-label="FAQ categories" className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <a
                key={group.anchor}
                href={`#${group.anchor}`}
                className="group inline-flex items-center gap-2 border border-white/20 px-3 py-1.5 text-xs font-bold text-slate-200 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                <span className="font-mono text-[10px] text-amber-400 group-hover:text-navy-950">
                  {group.number}
                </span>
                {group.category}
                <span className="font-mono text-[10px] text-slate-400 group-hover:text-navy-950">
                  ({group.items.length})
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-10 sm:pb-24 sm:pt-14">
        <div className="container-page max-w-4xl">
          <div className="space-y-11">
            {groups.map((group) => (
              <section key={group.anchor} id={group.anchor} className="scroll-mt-28">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-navy-950 pb-4">
                  <div className="flex items-baseline gap-3">
                    <span className="index-tag self-center">{group.number}</span>
                    <h2 className="type-condensed text-[clamp(2rem,3.4vw,2.8rem)] leading-[0.95] text-navy-950">
                      {group.category}
                    </h2>
                  </div>
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {group.items.length} {group.items.length === 1 ? "question" : "questions"}
                  </span>
                </div>

                <div className="mt-5 divide-y divide-slate-200 border border-slate-300 bg-white">
                  {group.items.map((item) => (
                    <details key={item.question} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-display text-[15px] font-bold leading-snug text-navy-950 transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-600 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <span className="flex size-7 shrink-0 items-center justify-center border border-slate-300 text-slate-600 transition-colors group-open:border-amber-500 group-open:bg-amber-500 group-open:text-navy-950">
                          <Plus
                            size={15}
                            className="transition-transform duration-200 group-open:rotate-45"
                            aria-hidden="true"
                          />
                        </span>
                      </summary>
                      <div className="px-4 pb-5 pr-10 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pr-14">
                        <p>{item.answer}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="mt-14 border-t-[4px] border-amber-500 bg-navy-950 p-6 text-white sm:p-9">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <span className="flex size-11 items-center justify-center bg-amber-500 text-navy-950">
                  <Mail size={20} aria-hidden="true" />
                </span>
                <p className="mt-5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-400">
                  Demo support desk
                </p>
                <h2 className="type-condensed mt-2 text-[clamp(2rem,3.4vw,2.8rem)] uppercase leading-[0.92] text-white">
                  Still stuck? Talk to a human (well, a demo one).
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Email{" "}
                  <span className="font-semibold text-white">support@voltedge.example</span> — it is
                  a fictional address created for this project and is not monitored. For policy
                  details, the shipping and returns page has the full illustrative text.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
                <ButtonLink href="/shipping-returns" variant="primary">
                  Shipping &amp; returns policy
                </ButtonLink>
                <ButtonLink href="/about#demo" variant="outline-light">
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
