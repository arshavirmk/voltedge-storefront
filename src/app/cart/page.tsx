import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Your cart
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Your cart is saved locally in this browser. Adjust quantities, test a promo code, then
            continue to the demo checkout.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <CartView />
        </div>
      </section>
    </>
  );
}
