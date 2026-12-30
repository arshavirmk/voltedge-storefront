import type { Metadata } from "next";
import { AdminProducts } from "@/components/admin/admin-products";
import { PageHero } from "@/components/ui/page-hero";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Manage Products",
  description: "Add, edit and remove products in the local VoltEdge demo catalog.",
  path: "/admin/products",
  noindex: true,
});

export default function AdminProductsPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/admin" },
          { label: "Products" },
        ]}
        label="Admin / Catalog"
        title="Manage products"
        description="Search the demo catalog, update pricing and stock, or add a new product using photos from the local image library."
      />
      <section className="section-pad bg-canvas">
        <div className="container-page">
          <AdminProducts />
        </div>
      </section>
    </>
  );
}
