import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/account/register-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Create a local account",
  description:
    "Create a local VoltEdge demo account stored only in your browser to keep demo orders and addresses together.",
  path: "/register",
  noindex: true,
});

export default function RegisterPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-5 sm:py-7">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Create account" }]} />
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-end lg:gap-10">
            <div>
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                <span className="h-px w-7 bg-amber-600" aria-hidden="true" />
                Account setup / Local demo
              </p>
              <h1 className="type-condensed mt-2.5 text-[clamp(3.3rem,6.9vw,5.8rem)] uppercase leading-[0.85] text-navy-950">
                Create a local account
              </h1>
            </div>
            <p className="max-w-md border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-slate-700 lg:mb-1.5">
              Keep your demo orders and delivery addresses together in this browser. No email
              verification and nothing is sent anywhere.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <Suspense
              fallback={
                <div
                  className="h-[660px] animate-pulse border border-slate-300 bg-slate-100 lg:h-[640px]"
                  aria-hidden="true"
                />
              }
            >
              <RegisterForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
