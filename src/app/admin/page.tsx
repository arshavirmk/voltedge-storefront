import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Dashboard",
  description: "Local VoltEdge portfolio admin demo for managing products, inventory and orders.",
  path: "/admin",
  noindex: true,
});

export default function AdminPage() {
  return (
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Admin" }]} />
        <div className="mt-6 max-w-2xl">
          <p className="eyebrow text-amber-600">Admin demo</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Store dashboard
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Review sales, inventory and order statuses, or update the catalog. Everything here runs
            against the seeded demo data saved in your browser.
          </p>
        </div>
        <div className="mt-8">
          <AdminDashboard />
        </div>
      </div>
    </section>
  );
}
