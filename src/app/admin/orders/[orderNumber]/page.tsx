import type { Metadata } from "next";
import { AdminOrderDetail } from "@/components/admin/admin-order-detail";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin" },
            { label: "Orders", href: "/admin/orders" },
            { label: "Order detail" },
          ]}
        />
        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Order detail
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Inspect items, customer details and pricing, then move the order through fulfilment.
            Changes are reflected in the customer&rsquo;s account order history in this browser.
          </p>
        </div>
        <div className="mt-8">
          <AdminOrderDetail orderNumber={orderNumber} />
        </div>
      </div>
    </section>
  );
}
