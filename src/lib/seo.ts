import type { Metadata } from "next";

export const SITE_NAME = "VoltEdge";
export const SITE_TAGLINE = "Electrical Supply";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
  /\/+$/,
  "",
);
export const SITE_DESCRIPTION =
  "Spec-first electrical supplies for contractors and maintenance teams: circuit protection, cables, LEDs, tools and power distribution. Interactive demo storefront.";
export const DEFAULT_OG_IMAGE = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "VoltEdge — electrical supplies for serious work",
};

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function brandedTitle(title?: string): string {
  if (!title) return `${SITE_NAME} | Electrical Supplies for Serious Work`;
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

interface PageMetaInput {
  title?: string;
  description: string;
  path: string;
  noindex?: boolean;
  image?: { url: string; width?: number; height?: number; alt: string };
  type?: "website" | "article";
}

export function buildPageMetadata({
  title,
  description,
  path,
  noindex = false,
  image = DEFAULT_OG_IMAGE,
  type = "website",
}: PageMetaInput): Metadata {
  const fullTitle = brandedTitle(title);
  const url = absoluteUrl(path);

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

export const ROOT_TITLE = "VoltEdge | Electrical Supplies for Serious Work";

export const ROOT_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: ROOT_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: ROOT_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: ROOT_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};
