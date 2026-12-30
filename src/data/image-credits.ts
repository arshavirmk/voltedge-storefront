import type { ImageCredit } from "@/types";

function credit(
  id: string,
  author: string,
  usedFor: string[],
  authorUrl?: string,
): ImageCredit {
  return {
    id,
    author,
    ...(authorUrl ? { authorUrl } : {}),
    sourceUrl: `https://www.pexels.com/photo/${id}/`,
    license: "Pexels License",
    usedFor,
  };
}

const CONTRIBUTOR = "Pexels contributor";

export const IMAGE_CREDITS: ImageCredit[] = [
  credit("28950842", "ranjeet", ["DIN-Rail Miniature Circuit Breaker product photography"], "https://www.pexels.com/@ranjeet-860714737"),
  credit("38171183", CONTRIBUTOR, ["Molded Case Circuit Breaker product photography"]),
  credit("8381832", "Zulaima Rakhmatiar", ["IP65 Rotary Isolator product photography"]),
  credit("17264228", CONTRIBUTOR, ["XHHW-2 Building Wire product photography"]),
  credit("6156593", CONTRIBUTOR, ["Liquid-Tight Flexible Conduit product photography"]),
  credit("3541555", CONTRIBUTOR, ["Heavy-Duty Extension Cord product photography"]),
  credit("17072947", CONTRIBUTOR, ["Tri-Rated Panel Wire Kit product photography"]),
  credit("2881229", CONTRIBUTOR, ["Cat6 Patch Cables product photography"]),
  credit("29744511", CONTRIBUTOR, ["LumenCore A19 LED Bulb product photography"]),
  credit("29744516", CONTRIBUTOR, ["LumenCore T-Shape LED Bulb product photography"]),
  credit("2044447", CONTRIBUTOR, ["Heritage LED Filament Bulb product photography"]),
  credit("383838", CONTRIBUTOR, ["Contractor LED Bulb Pack product photography"]),
  credit("3615711", CONTRIBUTOR, ["Edge Series Switched Double Socket product photography"]),
  credit("14129562", CONTRIBUTOR, ["IP44 Surface-Mount Switch product photography"]),
  credit("7111158", CONTRIBUTOR, ["LumaTouch Smart Light Switch product photography"]),
  credit("3615719", CONTRIBUTOR, ["Edge Series Rocker Switch product photography"]),
  credit("5806812", "Ahnaf Piash", ["VX-820 Digital Multimeter product photography"]),
  credit("772444", CONTRIBUTOR, ["VX-CM60 Clamp Meter product photography"]),
  credit("5853935", CONTRIBUTOR, ["VDE Insulated Pliers Set product photography"]),
  credit("6349399", "Eric Mufasa", ["Installation Test Kit product photography"]),
  credit("13785838", CONTRIBUTOR, ["IP65 Surface Distribution Enclosure product photography"]),
  credit("35573433", CONTRIBUTOR, ["24-Way Distribution Board product photography"]),
  credit("33813267", CONTRIBUTOR, ["Surge-Protected Power Strip product photography"]),
  credit("33706880", "Shameer Vayalakkad Hydrose", ["Main Distribution Switchboard product photography", "Power Distribution application reference photo"]),
  credit("28942196", CONTRIBUTOR, ["Motor Control Panel product photography"]),
  credit("19841115", CONTRIBUTOR, ["Interface Relay Module product photography"]),
  credit("34194564", CONTRIBUTOR, ["Right-Angle Gear Motor product photography"]),
  credit("37929911", CONTRIBUTOR, ["Hybrid Solar Inverter product photography"]),
  credit("6519918", CONTRIBUTOR, ["Homepage hero image"]),
  credit("21812143", CONTRIBUTOR, ["About page lead image"]),
  credit("9679179", "Aizat Ramlan", ["About page field photo and homepage editorial panel"]),
  credit("17842832", CONTRIBUTOR, ["Industrial Electrical Equipment category tile", "Industrial application reference photo", "Homepage CTA background"]),
  credit("12657554", CONTRIBUTOR, ["Cables & Wires category tile", "Cables & Wires application reference photo"]),
  credit("5581856", CONTRIBUTOR, ["Lighting & LED category tile", "Lighting & LED application reference photo"]),
  credit("14681225", CONTRIBUTOR, ["Switches & Sockets category tile", "Switches & Sockets application reference photo"]),
  credit("257736", "Pixabay", ["Circuit Protection category tile", "Circuit Protection application reference photo"]),
  credit("33531830", CONTRIBUTOR, ["Electrical Tools category tile", "Electrical Tools application reference photo"]),
  credit("28265032", CONTRIBUTOR, ["Power Distribution category tile", "Main Distribution Switchboard application reference photo"]),
];

export const IMAGE_CREDIT_BY_ID: Record<string, ImageCredit> = IMAGE_CREDITS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, ImageCredit>,
);
