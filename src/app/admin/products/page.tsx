import type { Metadata } from "next";
import { AdminProducts } from "@/components/admin/admin-products";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Manage Products",
  description: "Add, edit and remove products in the local VoltEdge demo catalog.",
  path: "/admin/products",
  noindex: true,
});

export default function AdminProductsPage() {
  return (
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin" },
            { label: "Products" },
          ]}
        />
        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Manage products
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Search the demo catalog, update pricing and stock, or add a new product using photos from
            the local image library.
          </p>
        </div>
        <div className="mt-8">
          <AdminProducts />
        </div>
      </div>
    </section>
  );
}
