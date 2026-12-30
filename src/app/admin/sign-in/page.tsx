import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAuthSkeleton, AdminSignInForm } from "@/components/admin/admin-sign-in-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Demo Sign-In",
  description: "Sign in to the local VoltEdge portfolio admin demo.",
  path: "/admin/sign-in",
  noindex: true,
});

export default function AdminSignInPage() {
  return (
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Admin sign-in" }]} />
        <div className="mt-6 max-w-2xl">
          <p className="eyebrow text-amber-600">Portfolio admin demo</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Admin sign-in
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Use the published admin credentials to manage demo products, inventory levels and order
            statuses. The admin session stays on this browser only.
          </p>
        </div>
        <div className="mt-8">
          <Suspense fallback={<AdminAuthSkeleton />}>
            <AdminSignInForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
