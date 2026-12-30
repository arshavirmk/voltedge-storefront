import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

const DISALLOWED_PATHS = [
  "/account",
  "/admin",
  "/cart",
  "/checkout",
  "/order-confirmation",
  "/sign-in",
  "/register",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: DISALLOWED_PATHS,
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
