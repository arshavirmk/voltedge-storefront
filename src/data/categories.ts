import type { Category, CategorySlug } from "@/types";

export const CATEGORIES: Category[] = [
  {
    slug: "industrial-electrical-equipment",
    name: "Industrial Electrical Equipment",
    shortName: "Industrial Equipment",
    tagline: "Control panels, relays, drives and inverters built for continuous duty.",
    description:
      "Specify the equipment that keeps production moving: motor control panels, interface relays, gear motors and hybrid inverters. Every listing includes the ratings, enclosure data and integration details you need to plan a reliable installation.",
    image: "/images/categories/industrial-electrical-equipment.jpg",
    imageAlt: "Engineer in high-visibility clothing inspecting an industrial control cabinet",
    photoId: "17842832",
    seoTitle: "Industrial Electrical Equipment | VoltEdge",
    seoDescription:
      "Shop industrial electrical equipment: motor control panels, interface relays, gear motors and hybrid inverters with clear specifications and demo checkout.",
  },
  {
    slug: "cables-wires",
    name: "Cables & Wires",
    shortName: "Cables & Wires",
    tagline: "Building wire, flexible conduit, patch cables and job-site cords.",
    description:
      "From the feeder to the final patch lead, the right cable keeps an installation safe, serviceable and easy to trace. Browse copper building wire, liquid-tight conduit, tri-rated panel wire, Cat6 patch packs and heavy-duty extension cords.",
    image: "/images/categories/cables-wires.jpg",
    imageAlt: "Assorted insulated cables and wires prepared for termination",
    photoId: "12657554",
    seoTitle: "Cables & Wires — Building Wire & Conduit | VoltEdge",
    seoDescription:
      "Shop building wire, flexible conduit, tri-rated panel wire, Cat6 patch cables and heavy-duty extension cords with specs and package quantities.",
  },
  {
    slug: "lighting-led",
    name: "Lighting & LED",
    shortName: "Lighting & LED",
    tagline: "Bulbs and contractor packs for commercial, industrial and residential lighting.",
    description:
      "Match the lamp to the space: warm dimmable A19 bulbs for living areas, high-output T-shape lamps for workshops, filament bulbs for hospitality and value contractor packs for large projects. Every lamp lists lumens, color temperature and dimming details.",
    image: "/images/categories/lighting-led.jpg",
    imageAlt: "High-output floodlights mounted on a stadium lighting mast",
    photoId: "5581856",
    seoTitle: "LED Bulbs & Contractor Lighting Packs | VoltEdge",
    seoDescription:
      "Shop A19 LEDs, T-shape high-output lamps, dimmable filament bulbs and 24-pack contractor lighting with clear lumen, CCT and dimming details.",
  },
  {
    slug: "switches-sockets",
    name: "Switches & Sockets",
    shortName: "Switches & Sockets",
    tagline: "Wiring devices that look sharp and switch cleanly, day after day.",
    description:
      "Thoughtful details for high-traffic walls: switched outlets, 2-way rocker switches, splash-resistant surface switches and touch-control smart switches. Compare finishes, terminal capacity, mounting depth and control options at a glance.",
    image: "/images/categories/switches-sockets.jpg",
    imageAlt: "Row of white switch and socket outlet plates installed on a wall",
    photoId: "14681225",
    seoTitle: "Switches & Sockets — Wiring Devices | VoltEdge",
    seoDescription:
      "Shop switched double sockets, surface-mount switches, smart touch switches and rocker switches with installation details and regional standards.",
  },
  {
    slug: "circuit-protection",
    name: "Circuit Protection",
    shortName: "Circuit Protection",
    tagline: "Breakers, isolators and panel protection sized for the circuit ahead.",
    description:
      "Protect people, cables and equipment without guesswork. Our circuit protection range covers DIN-rail branch breakers, molded case feeder breakers and lockable rotary isolators, with trip curves, breaking capacities and terminal data listed clearly.",
    image: "/images/categories/circuit-protection.jpg",
    imageAlt: "Technician testing a DIN-rail circuit breaker with a voltage tester",
    photoId: "257736",
    seoTitle: "Circuit Breakers & Isolators | VoltEdge",
    seoDescription:
      "Shop DIN-rail miniature circuit breakers, 3-pole molded case breakers and IP65 rotary isolators with trip curves, ratings and breaking capacities.",
  },
  {
    slug: "electrical-tools",
    name: "Electrical Tools",
    shortName: "Electrical Tools",
    tagline: "Test instruments and VDE insulated hand tools for confident diagnostics.",
    description:
      "Test before you touch. This collection brings together true-RMS multimeters, AC/DC clamp meters, 1,000V VDE insulated pliers and a bundled installation kit — with safety ratings and included accessories spelled out for every item.",
    image: "/images/categories/electrical-tools.jpg",
    imageAlt: "Electrician taking a voltage reading with a digital multimeter",
    photoId: "33531830",
    seoTitle: "Electrical Test Meters & VDE Tools | VoltEdge",
    seoDescription:
      "Shop true-RMS digital multimeters, AC/DC clamp meters, VDE insulated pliers sets and installation test kits with clear safety ratings and kit contents.",
  },
  {
    slug: "power-distribution",
    name: "Power Distribution",
    shortName: "Power Distribution",
    tagline: "Enclosures, boards and switchgear that organize and protect every feeder.",
    description:
      "Bring order to every circuit. Choose weatherproof enclosures, 24-way boards with surge protection, surge-protected power strips and floor-standing switchboards, each with enclosure ratings, ways and installation details you can specify from.",
    image: "/images/categories/power-distribution.jpg",
    imageAlt: "Wall-mounted electrical meters and distribution equipment with color-coded wiring",
    photoId: "28265032",
    seoTitle: "Distribution Boards, Enclosures & Switchgear | VoltEdge",
    seoDescription:
      "Shop IP65 distribution enclosures, 24-way boards with SPD, surge-protected power strips and main switchboards with ratings, ways and dimensions.",
  },
];

export const CATEGORY_MAP: Record<CategorySlug, Category> = CATEGORIES.reduce(
  (acc, category) => {
    acc[category.slug] = category;
    return acc;
  },
  {} as Record<CategorySlug, Category>,
);

export const CATEGORY_SLUGS = CATEGORIES.map((category) => category.slug);

export function isCategorySlug(value: string | null | undefined): value is CategorySlug {
  return Boolean(value && (CATEGORY_SLUGS as string[]).includes(value));
}

export function getCategory(slug: CategorySlug): Category {
  return CATEGORY_MAP[slug];
}
