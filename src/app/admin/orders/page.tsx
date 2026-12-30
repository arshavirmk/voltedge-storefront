import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin/admin-orders";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Manage Orders",
  description: "Review local demo orders and update fulfilment statuses.",
  path: "/admin/orders",
  noindex: true,
});

export default function AdminOrdersPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/admin" },
          { label: "Orders" },
        ]}
        label="Admin / Fulfilment"
        title="Manage orders"
        description="Filter the seeded and locally placed demo orders, then open one to move it through Processing, Packed, Shipped, Delivered or Cancelled."
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminOrders />
        </div>
      </section>
    </>
  );
}
