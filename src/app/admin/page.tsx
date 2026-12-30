import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Dashboard",
  description: "Local VoltEdge portfolio admin demo for managing products, inventory and orders.",
  path: "/admin",
  noindex: true,
});

export default function AdminPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Admin" }]}
        label="Admin demo / Overview"
        title="Store dashboard"
        description="Review sales, inventory and order statuses, or update the catalog. Everything here runs against the seeded demo data saved in your browser."
        size="lg"
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminDashboard />
        </div>
      </section>
    </>
  );
}
