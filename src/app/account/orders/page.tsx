import type { Metadata } from "next";
import { AccountOrders } from "@/components/account/account-orders";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Order history",
  description:
    "View demo orders placed with your VoltEdge account, including seeded sample orders and orders placed in this browser.",
  path: "/account/orders",
  noindex: true,
});

export default function AccountOrdersPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Orders" },
        ]}
        label="Account desk / Orders"
        title="Order history"
        description="Demo orders linked to your account, plus any guest demo orders placed with your account email in this browser."
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOrders />
        </div>
      </section>
    </>
  );
}
