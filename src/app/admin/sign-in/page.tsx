import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAuthSkeleton, AdminSignInForm } from "@/components/admin/admin-sign-in-form";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Demo Sign-In",
  description: "Sign in to the local VoltEdge portfolio admin demo.",
  path: "/admin/sign-in",
  noindex: true,
});

export default function AdminSignInPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Admin sign-in" }]}
        label="Portfolio admin demo / Access"
        title="Admin sign-in"
        description="Use the published admin credentials to manage demo products, inventory levels and order statuses. The admin session stays on this browser only."
        size="lg"
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <div className="mx-auto max-w-5xl">
            <Suspense fallback={<AdminAuthSkeleton />}>
              <AdminSignInForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
