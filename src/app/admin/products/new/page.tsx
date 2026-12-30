import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/product-form";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Add Product",
  description: "Create a new product in the local VoltEdge demo catalog.",
  path: "/admin/products/new",
  noindex: true,
});

export default function AdminNewProductPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/admin" },
          { label: "Products", href: "/admin/products" },
          { label: "Add product" },
        ]}
        label="Admin / Catalog / New entry"
        title="Add product"
        description="Create a new catalog entry with pricing, stock, copy, specs and a representative photo from the local image library. It appears across the storefront in this browser as soon as you save."
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminProductForm />
        </div>
      </section>
    </>
  );
}
