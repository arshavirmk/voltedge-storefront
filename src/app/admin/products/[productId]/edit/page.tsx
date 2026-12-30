import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/product-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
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
    <section className="bg-canvas pb-20 pt-6 sm:pb-24">
      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin" },
            { label: "Products", href: "/admin/products" },
            { label: "Edit product" },
          ]}
        />
        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-navy-950 sm:text-4xl">
            Edit product
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Update pricing, inventory, descriptions, specs or the product image. Saving rechecks cart
            quantities against the new stock level.
          </p>
        </div>
        <div className="mt-8">
          <AdminProductForm productId={productId} />
        </div>
      </div>
    </section>
  );
}
