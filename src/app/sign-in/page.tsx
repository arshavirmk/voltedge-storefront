import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanelSkeleton, SignInForm } from "@/components/account/sign-in-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign in",
  description:
    "Sign in to the VoltEdge demo account to view local demo orders, saved addresses and profile settings.",
  path: "/sign-in",
  noindex: true,
});

export default function SignInPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-5 sm:py-7">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sign in" }]} />
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-end lg:gap-10">
            <div>
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                <span className="h-px w-7 bg-amber-600" aria-hidden="true" />
                Account access / Local demo
              </p>
              <h1 className="type-condensed mt-2.5 text-[clamp(3.6rem,7.4vw,6.2rem)] uppercase leading-[0.85] text-navy-950">
                Sign in
              </h1>
            </div>
            <p className="max-w-md border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-slate-700 lg:mb-1.5">
              Access your local demo orders, saved delivery addresses and profile settings. Everything
              stays in this browser.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <Suspense fallback={<AuthPanelSkeleton />}>
              <SignInForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
