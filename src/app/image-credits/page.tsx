import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/ui/page-hero";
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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Image credits" }]}
        label={`Attribution / ${IMAGE_CREDITS.length} source photographs`}
        title="Image credits"
        description={
          <>
            <p>
              All product, category, editorial and library photographs used in this demo are
              representative stock photography from{" "}
              <a
                href={PEXELS_LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
              >
                Pexels
              </a>{" "}
              and are used under the Pexels License. They show generic electrical equipment and
              worksites — not real VoltEdge products, because VoltEdge is fictional.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Images were resized, cropped and compressed locally for this project. Several source
              photos are used in more than one crop or placement, as noted below.
            </p>
          </>
        }
        size="lg"
        titleTransform="normal"
      />

      <section className="bg-canvas pb-20 pt-8 sm:pb-24 sm:pt-10">
        <div className="container-page">
          <div className="flex items-center justify-between gap-4 border-b-2 border-navy-950 pb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-600">
            <span>Index / Photographer</span>
            <span className="hidden sm:inline">Usage / Source</span>
          </div>

          <ol className="grid gap-x-10 md:grid-cols-2">
            {IMAGE_CREDITS.map((credit, index) => (
              <li
                key={credit.id}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-b border-slate-300 py-4 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4 sm:py-5"
              >
                <span className="pt-0.5 font-mono text-[11px] font-bold tracking-[0.06em] text-amber-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-950">
                        {credit.authorUrl ? (
                          <a
                            href={credit.authorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-slate-300 underline-offset-4 hover:decoration-navy-950"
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
                      className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-bold text-navy-800 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-navy-950"
                    >
                      View source
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {credit.usedFor.map((usage) => (
                      <li key={usage}>
                        <Badge
                          tone="neutral"
                          className="max-w-full whitespace-normal break-words text-left leading-relaxed"
                        >
                          {usage}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-5 border border-slate-300 border-t-[4px] border-t-navy-950 bg-white p-5 text-xs leading-relaxed text-slate-600 sm:grid-cols-2 sm:p-6">
            <div>
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-navy-950">
                License &amp; attribution
              </p>
              <p className="mt-2">
                Pexels photos are free to use under the Pexels License; attribution is not required
                but is provided here as good practice and to make the demo&rsquo;s use of stock
                imagery transparent. See the{" "}
                <a
                  href={PEXELS_LICENSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-navy-900 underline decoration-amber-500 underline-offset-2 hover:decoration-navy-950"
                >
                  Pexels License
                </a>{" "}
                for the original terms.
              </p>
            </div>
            <div className="border-t border-slate-200 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-navy-950">
                Everything else
              </p>
              <p className="mt-2">
                The VoltEdge logo, interface icons (Lucide, ISC License), page layouts, charts and
                social share artwork were created for this project. Brand names, product names and
                product copy are fictional.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
