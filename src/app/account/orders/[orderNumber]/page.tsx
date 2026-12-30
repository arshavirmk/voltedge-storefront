import type { Metadata } from "next";
import { AccountOrderDetail } from "@/components/account/account-order-detail";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-7 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Account", href: "/account" },
              { label: "Orders", href: "/account/orders" },
              { label: orderNumber },
            ]}
          />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-navy-950 sm:text-4xl">
            Order {orderNumber}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Items, status history, totals and delivery details for this demo order.
          </p>
        </div>
      </section>

      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AccountOrderDetail orderNumber={orderNumber} />
        </div>
      </section>
    </>
  );
}
