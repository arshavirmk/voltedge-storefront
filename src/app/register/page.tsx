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
    <section className="section-pad bg-canvas">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Create account" }]} />
        <div className="mx-auto mt-6 max-w-5xl">
          <Suspense
            fallback={
              <div
                className="h-[640px] animate-pulse rounded-3xl border border-slate-200 bg-white lg:h-[620px]"
                aria-hidden="true"
              />
            }
          >
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
