import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="relative overflow-hidden border-b border-slate-200 bg-canvas">
        <div className="blueprint-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-5 sm:py-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Cart", href: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-end lg:gap-10">
            <div>
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                <span className="h-px w-7 bg-amber-600" aria-hidden="true" />
                Order desk / Checkout
              </p>
              <h1 className="type-condensed mt-2.5 text-[clamp(3.3rem,6.9vw,5.8rem)] uppercase leading-[0.85] text-navy-950">
                Demo checkout
              </h1>
            </div>
            <p className="max-w-md border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-slate-700 lg:mb-1.5">
              Enter contact and delivery details, pick a shipping method and place a demo order. No
              payment step or card details are involved.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <CheckoutView />
        </div>
      </section>
    </>
  );
}
