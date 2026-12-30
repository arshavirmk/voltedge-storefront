import type { Metadata } from "next";
import { AdminOrderDetail } from "@/components/admin/admin-order-detail";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Order Detail",
  description: "Review a local demo order and update its fulfilment status.",
  path: "/admin/orders",
  noindex: true,
});

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/admin" },
          { label: "Orders", href: "/admin/orders" },
          { label: "Order detail" },
        ]}
        label="Admin / Fulfilment / Order"
        title="Order detail"
        description="Inspect items, customer details and pricing, then move the order through fulfilment. Changes are reflected in the customer’s account order history in this browser."
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminOrderDetail orderNumber={orderNumber} />
        </div>
      </section>
    </>
  );
}
