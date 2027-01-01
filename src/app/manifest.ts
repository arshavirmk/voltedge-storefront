import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VoltEdge — Electrical Supplies Demo",
    short_name: "VoltEdge",
    description:
      "A fictional electrical supply storefront demo: browse products, build a cart, place local demo orders and manage a catalog.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7f9",
    theme_color: "#172b46",
    lang: "en-US",
    dir: "ltr",
    icons: [
      {
        src: "/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
        purpose: "any",
      },
    ],
  };
}
