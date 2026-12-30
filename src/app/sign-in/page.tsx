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
    <section className="section-pad bg-canvas">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sign in" }]} />
        <div className="mx-auto mt-6 max-w-5xl">
          <Suspense fallback={<AuthPanelSkeleton />}>
            <SignInForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
