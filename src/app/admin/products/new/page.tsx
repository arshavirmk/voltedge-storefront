import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/product-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Add Product",
  description: "Create a new product in the local VoltEdge demo catalog.",
  path: "/admin/products/new",
  noindex: true,
});

export default function AdminNewProductPage() {
  return (
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin" },
            { label: "Products", href: "/admin/products" },
            { label: "Add product" },
          ]}
        />
        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Add product
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Create a new catalog entry with pricing, stock, copy, specs and a representative photo
            from the local image library. It appears across the storefront in this browser as soon as
            you save.
          </p>
        </div>
        <div className="mt-8">
          <AdminProductForm />
        </div>
      </div>
    </section>
  );
}
