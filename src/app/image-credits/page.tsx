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
                className="font-semibold text-ink underline decoration-volt decoration-2 underline-offset-4 hover:text-volt-deep"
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
          <div className="flex items-center justify-between gap-4 rounded-full border border-line bg-white px-4 py-2.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:px-5">
            <span>Index / Photographer</span>
            <span className="hidden sm:inline">Usage / Source</span>
          </div>

          <ol className="mt-5 grid gap-4 md:grid-cols-2">
            {IMAGE_CREDITS.map((credit, index) => (
              <li
                key={credit.id}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 rounded-[22px] border border-line bg-white p-4 transition-colors hover:border-volt/30 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4 sm:p-5"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-mist font-mono text-[11px] font-semibold tracking-[0.04em] text-volt-deep">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {credit.authorUrl ? (
                          <a
                            href={credit.authorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full underline decoration-line underline-offset-4 hover:text-volt-deep hover:decoration-volt"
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
                      className="inline-flex shrink-0 items-center gap-1 rounded-full text-xs font-semibold text-volt-deep underline decoration-volt/50 decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink"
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

          <div className="mt-8 grid gap-5 overflow-hidden rounded-[28px] bg-ink p-5 text-xs leading-relaxed text-slate-300 sm:grid-cols-2 sm:p-7">
            <div>
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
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
                  className="font-semibold text-white underline decoration-aqua underline-offset-2 hover:text-aqua"
                >
                  Pexels License
                </a>{" "}
                for the original terms.
              </p>
            </div>
            <div className="border-t border-white/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-aqua">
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
