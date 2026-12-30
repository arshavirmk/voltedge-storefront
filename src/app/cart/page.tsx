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
      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-5 sm:py-7">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-end lg:gap-10">
            <div>
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                <span className="h-px w-7 bg-amber-600" aria-hidden="true" />
                Order desk / Cart
              </p>
              <h1 className="type-condensed mt-2.5 text-[clamp(3.6rem,7.4vw,6.2rem)] uppercase leading-[0.85] text-navy-950">
                Your cart
              </h1>
            </div>
            <p className="max-w-md border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-slate-700 lg:mb-1.5">
              Your cart is saved locally in this browser. Adjust quantities, test a promo code, then
              continue to the demo checkout.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <CartView />
        </div>
      </section>
    </>
  );
}
