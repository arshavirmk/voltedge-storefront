import type { Metadata } from "next";
import { AccountOrderDetail } from "@/components/account/account-order-detail";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Order details",
  description: "Review the details, status timeline and delivery information for a VoltEdge demo order.",
  path: "/account/orders",
  noindex: true,
});

export default async function AccountOrderDetailPage({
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
          { label: "Account", href: "/account" },
          { label: "Orders", href: "/account/orders" },
          { label: orderNumber },
        ]}
        label="Account desk / Order record"
        title={`Order ${orderNumber}`}
        description="Items, status history, totals and delivery details for this demo order."
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOrderDetail orderNumber={orderNumber} />
        </div>
      </section>
    </>
  );
}
