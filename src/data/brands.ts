import type { Brand, BrandSlug } from "@/types";

export const BRANDS: Brand[] = [
  {
    slug: "voltedge-pro",
    name: "VoltEdge Pro",
    tagline: "Wiring devices and job-site power for everyday professionals.",
    description:
      "VoltEdge Pro is the house brand for the parts contractors reach for daily: switched outlets, rocker switches, touch controls and tough extension cords. Designed for clean installs and long service life.",
    focus: "Wiring devices & job-site power",
  },
  {
    slug: "breakerpoint",
    name: "BreakerPoint",
    tagline: "Decisive protection for modern panels.",
    description:
      "BreakerPoint builds miniature and molded case circuit breakers and distribution boards around one idea: a clear, dependable trip when something goes wrong. Ratings and breaking capacities are listed upfront.",
    focus: "Circuit protection & distribution boards",
  },
  {
    slug: "ampline",
    name: "AmpLine",
    tagline: "The connective tissue of reliable control systems.",
    description:
      "AmpLine supplies tri-rated panel wire, Cat6 patch cables and interface relay modules that make control panels and networks easier to build, trace and maintain.",
    focus: "Wire, cable & control components",
  },
  {
    slug: "lumengrid",
    name: "LumenGrid",
    tagline: "Light that works as hard as you do.",
    description:
      "From warm 2700K A19 lamps to high-output T-shape bulbs and bulk contractor packs, LumenGrid covers residential, commercial and industrial lighting with clearly stated performance.",
    focus: "Commercial & industrial lighting",
  },
  {
    slug: "conduitworks",
    name: "ConduitWorks",
    tagline: "Clean routes. Confident installs.",
    description:
      "ConduitWorks focuses on getting power from A to B safely: liquid-tight flexible conduit and stranded copper building wire for feeders, branch circuits and wet-location runs.",
    focus: "Conduit, wire & cable routing",
  },
  {
    slug: "phaselab",
    name: "PhaseLab",
    tagline: "Measure precisely. Work safely.",
    description:
      "PhaseLab makes diagnostic instruments and insulated hand tools for electricians who test before they touch. Every meter lists its CAT safety rating and every tool its VDE voltage rating.",
    focus: "Test instruments & insulated tools",
  },
  {
    slug: "ohmcraft",
    name: "Ohmcraft",
    tagline: "Heavy-duty control for demanding loads.",
    description:
      "Ohmcraft supplies enclosures, switchboards, motor control panels, gear motors and hybrid inverters for industrial and large commercial installations where uptime matters.",
    focus: "Switchgear, enclosures & drives",
  },
  {
    slug: "arcsafe",
    name: "ArcSafe",
    tagline: "A safer boundary between power and people.",
    description:
      "ArcSafe concentrates on isolation and surge protection: lockable rotary isolators for local maintenance safety and surge-protected power strips for sensitive equipment.",
    focus: "Isolation & surge protection",
  },
];

export const BRAND_MAP: Record<BrandSlug, Brand> = BRANDS.reduce(
  (acc, brand) => {
    acc[brand.slug] = brand;
    return acc;
  },
  {} as Record<BrandSlug, Brand>,
);

export const BRAND_SLUGS = BRANDS.map((brand) => brand.slug);

export function isBrandSlug(value: string | null | undefined): value is BrandSlug {
  return Boolean(value && (BRAND_SLUGS as string[]).includes(value));
}

export function getBrand(slug: BrandSlug): Brand {
  return BRAND_MAP[slug];
}
