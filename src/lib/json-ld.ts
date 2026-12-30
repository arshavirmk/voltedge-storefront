import { BRAND_MAP } from "@/data/brands";
import { CATEGORY_MAP } from "@/data/categories";
import type { FaqItem } from "@/data/content";
import type { Product } from "@/types";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

type JsonObject = Record<string, unknown>;
type JsonLdData = JsonObject | JsonObject[];

const SCHEMA_CONTEXT = "https://schema.org";

export function organizationJsonLd(): JsonObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    description: SITE_DESCRIPTION,
    email: "support@voltedge.example",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Seattle",
      addressRegion: "WA",
      addressCountry: "US",
    },
  };
}

export function websiteJsonLd(): JsonObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function homeJsonLd(): JsonLdData {
  return [organizationJsonLd(), websiteJsonLd()];
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): JsonObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Product structured data intentionally omits aggregateRating and review
 * because the catalog's ratings and reviews are seeded demo content.
 */
export function productJsonLd(product: Product): JsonObject {
  const url = absoluteUrl(`/product/${product.slug}`);
  const categoryName = CATEGORY_MAP[product.category]?.name ?? product.category;
  const brandName = BRAND_MAP[product.brand]?.name ?? product.brand;

  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku,
    category: categoryName,
    brand: { "@type": "Brand", name: brandName },
    image: product.images.map((image) => absoluteUrl(image.src)),
    url,
    additionalProperty: product.specs.map((spec) => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.value,
    })),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };
}

export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string }>;
}): JsonObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
      })),
    },
  };
}

export function faqPageJsonLd(items: FaqItem[]): JsonObject {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
