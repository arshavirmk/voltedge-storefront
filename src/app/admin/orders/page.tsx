import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin/admin-orders";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Manage Orders",
  description: "Review local demo orders and update fulfilment statuses.",
  path: "/admin/orders",
  noindex: true,
});

export default function AdminOrdersPage() {
  return (
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin" },
            { label: "Orders" },
          ]}
        />
        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Manage orders
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Filter the seeded and locally placed demo orders, then open one to move it through
            Processing, Packed, Shipped, Delivered or Cancelled.
          </p>
        </div>
        <div className="mt-8">
          <AdminOrders />
        </div>
      </div>
    </section>
  );
}
