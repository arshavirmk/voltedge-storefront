import type { Metadata } from "next";
import { ProductDetail } from "@/components/product/product-detail";
import { JsonLd } from "@/components/seo/json-ld";
import { CATEGORY_MAP } from "@/data/categories";
import { SEED_PRODUCTS } from "@/data/products";
import { getProductBySlug } from "@/lib/catalog";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEED_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(SEED_PRODUCTS, slug);

  if (!product) {
    return {
      title: "Product details",
      robots: { index: false, follow: true },
    };
  }

  const primaryImage = product.images[0];
  return buildPageMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/product/${product.slug}`,
    image: primaryImage
      ? {
          url: primaryImage.src,
          width: 1200,
          height: 1500,
          alt: primaryImage.alt,
        }
      : undefined,
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(SEED_PRODUCTS, slug);

  const categoryName = product ? CATEGORY_MAP[product.category]?.name ?? product.category : "";

  return (
    <>
      {product ? (
        <JsonLd
          data={[
            productJsonLd(product),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: categoryName, path: `/categories/${product.category}` },
              { name: product.name, path: `/product/${product.slug}` },
            ]),
          ]}
        />
      ) : null}
      <ProductDetail slug={slug} />
    </>
  );
}
