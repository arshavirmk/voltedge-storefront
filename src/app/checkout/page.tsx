import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Demo checkout",
  description:
    "Complete the VoltEdge demo checkout with your contact and delivery details. No payment details are collected and no real order is placed.",
  path: "/checkout",
  noindex: true,
});

export default function CheckoutPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
        label="Order desk / Checkout"
        title="Demo checkout"
        description="Enter contact and delivery details, pick a shipping method and place a demo order. No payment step or card details are involved."
        size="lg"
        titleTransform="normal"
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <CheckoutView />
        </div>
      </section>
    </>
  );
}
