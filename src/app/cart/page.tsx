import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Your cart",
  description:
    "Review the items in your VoltEdge demo cart, adjust quantities, apply a demo promo code and continue to the demo checkout.",
  path: "/cart",
  noindex: true,
});

export default function CartPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]}
        label="Order desk / Cart"
        title="Your cart"
        description="Your cart is saved locally in this browser. Adjust quantities, test a promo code, then continue to the demo checkout."
        size="md"
        titleTransform="normal"
      />

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <CartView />
        </div>
      </section>
    </>
  );
}
