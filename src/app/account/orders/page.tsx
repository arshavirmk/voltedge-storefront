import type { Metadata } from "next";
import { AccountOrders } from "@/components/account/account-orders";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Account", href: "/account" },
              { label: "Orders" },
            ]}
          />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Order history
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Demo orders linked to your account, plus any guest demo orders placed with your account
            email in this browser.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOrders />
        </div>
      </section>
    </>
  );
}
