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

      <section className="bg-ink text-white">
        <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Jump to
          </span>
          <nav aria-label="FAQ categories" className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <a
                key={group.anchor}
                href={`#${group.anchor}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-volt hover:bg-volt hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
              >
                <span className="font-mono text-[10px] text-aqua group-hover:text-white">
                  {group.number}
                </span>
                {group.category}
                <span className="font-mono text-[10px] text-slate-400 group-hover:text-white">
                  ({group.items.length})
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-10 sm:pb-24 sm:pt-14">
        <div className="container-page max-w-4xl">
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.anchor} id={group.anchor} className="scroll-mt-28">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-volt/10 px-2 font-mono text-[10px] font-semibold text-volt-deep">
                      {group.number}
                    </span>
                    <h2 className="type-condensed text-[clamp(1.9rem,3.4vw,2.7rem)] leading-[0.95] tracking-[-0.035em] text-ink">
                      {group.category}
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {group.items.length} {group.items.length === 1 ? "question" : "questions"}
                  </span>
                </div>

                <div className="overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_22px_50px_-42px_rgba(14,34,56,0.5)]">
                  {group.items.map((item) => (
                    <details key={item.question} className="group border-b border-line last:border-b-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[15px] font-semibold leading-snug text-ink transition-colors hover:bg-mist/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-volt sm:px-6 sm:py-5 sm:text-base [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mist text-slate-600 transition-colors group-open:bg-volt group-open:text-white">
                          <Plus
                            size={15}
                            className="transition-transform duration-200 group-open:rotate-45"
                            aria-hidden="true"
                          />
                        </span>
                      </summary>
                      <div className="px-5 pb-5 pr-10 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pr-16 sm:pb-6">
                        <p>{item.answer}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="relative mt-14 overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-9">
            <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-24 -top-28 size-[340px] rounded-full bg-[radial-gradient(circle,rgba(36,107,253,0.5),transparent_66%)]"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-volt text-white">
                  <Mail size={20} aria-hidden="true" />
                </span>
                <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-aqua">
                  Demo support desk
                </p>
                <h2 className="type-condensed mt-2.5 text-[clamp(2rem,3.4vw,2.8rem)] leading-[0.95] tracking-[-0.035em] text-white">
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
