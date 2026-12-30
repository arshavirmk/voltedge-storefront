import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/product-form";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Edit Product",
  description: "Update a product in the local VoltEdge demo catalog.",
  path: "/admin/products/edit",
  noindex: true,
});

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/admin" },
          { label: "Products", href: "/admin/products" },
          { label: "Edit product" },
        ]}
        label="Admin / Catalog / Edit entry"
        title="Edit product"
        description="Update pricing, inventory, descriptions, specs or the product image. Saving rechecks cart quantities against the new stock level."
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminProductForm productId={productId} />
        </div>
      </section>
    </>
  );
}
