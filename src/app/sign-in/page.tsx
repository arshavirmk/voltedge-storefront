import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanelSkeleton, SignInForm } from "@/components/account/sign-in-form";
import { PageHero } from "@/components/ui/page-hero";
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
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Sign in" }]}
        label="Account access / Local demo"
        title="Sign in"
        description="Access your local demo orders, saved delivery addresses and profile settings. Everything stays in this browser."
        size="md"
        titleTransform="normal"
      />

      <section className="section-pad bg-canvas">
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
