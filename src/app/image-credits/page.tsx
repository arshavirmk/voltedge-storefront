import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { IMAGE_CREDITS } from "@/data/image-credits";
import { breadcrumbJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Photo attributions for the VoltEdge demo storefront. All photography is representative stock imagery from Pexels, credited here by contributor and usage.";

export const metadata: Metadata = buildPageMetadata({
  title: "Image Credits",
  description: DESCRIPTION,
  path: "/image-credits",
});

const PEXELS_LICENSE_URL = "https://www.pexels.com/license/";

export default function ImageCreditsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Image credits", path: "/image-credits" },
        ])}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70"
          aria-hidden="true"
        />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Image credits" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow text-amber-600">
              <span className="font-mono text-[10px] font-bold text-slate-500">Attribution</span>
              {IMAGE_CREDITS.length} source photographs
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-navy-950 sm:text-[2.6rem]">
              Image credits
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              All product, category, editorial and library photographs used in this demo are
              representative stock photography from{" "}
              <a
                href={PEXELS_LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-navy-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
              >
                Pexels
              </a>{" "}
              and are used under the Pexels License. They show generic electrical equipment and
              worksites — not real VoltEdge products, because VoltEdge is fictional.
            </p>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">
              Images were resized, cropped and compressed locally for this project. Several source
              photos are used in more than one crop or placement, as noted below.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page">
          <ol className="grid gap-3 md:grid-cols-2">
            {IMAGE_CREDITS.map((credit, index) => (
              <li
                key={credit.id}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-[11px] font-bold text-slate-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-950">
                        {credit.authorUrl ? (
                          <a
                            href={credit.authorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-slate-300 underline-offset-4 hover:decoration-navy-800"
                          >
                            {credit.author}
                          </a>
                        ) : (
                          credit.author
                        )}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        Pexels photo #{credit.id}
                      </p>
                    </div>
                    <a
                      href={credit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-bold text-navy-800 underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-navy-900"
                    >
                      View source
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {credit.usedFor.map((usage) => (
                      <li key={usage}>
                        <Badge tone="neutral">{usage}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 shadow-sm sm:p-6">
            <p>
              <span className="font-bold text-navy-950">License &amp; attribution.</span> Pexels photos
              are free to use under the Pexels License; attribution is not required but is provided
              here as good practice and to make the demo&rsquo;s use of stock imagery transparent. See
              the{" "}
              <a
                href={PEXELS_LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-navy-900 underline decoration-amber-400 underline-offset-2 hover:decoration-navy-900"
              >
                Pexels License
              </a>{" "}
              for the original terms.
            </p>
            <p className="mt-2">
              <span className="font-bold text-navy-950">Everything else.</span> The VoltEdge logo,
              interface icons (Lucide, ISC License), page layouts, charts and social share artwork were
              created for this project. Brand names, product names and product copy are fictional.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
