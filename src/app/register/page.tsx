import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/account/register-form";
import { PageHero } from "@/components/ui/page-hero";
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
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Create account" }]}
        label="Account setup / Local demo"
        title="Create a local account"
        description="Keep your demo orders and delivery addresses together in this browser. No email verification and nothing is sent anywhere."
        size="lg"
        titleTransform="normal"
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <Suspense
              fallback={
                <div
                  className="h-[660px] animate-pulse rounded-[24px] border border-line bg-white lg:h-[640px]"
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
