import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = ".tmp/hires";
const OUT = "public/images";

const CATEGORY_APPLICATION = {
  "circuit-protection": { id: "257736", alt: "Technician testing a DIN-rail circuit breaker with a voltage tester" },
  "cables-wires": { id: "12657554", alt: "Assorted insulated cables and wires prepared for termination" },
  "lighting-led": { id: "5581856", alt: "High-output floodlights mounted on a stadium lighting mast" },
  "switches-sockets": { id: "14681225", alt: "Row of white switch and socket outlet plates installed on a wall" },
  "electrical-tools": { id: "33531830", alt: "Electrician taking a voltage reading with a digital multimeter" },
  "power-distribution": { id: "33706880", alt: "Row of low-voltage switchgear and distribution cabinets" },
  "industrial-electrical-equipment": { id: "17842832", alt: "Engineer in high-visibility clothing inspecting an industrial control cabinet" },
};

const CATEGORY_EDITORIAL = {
  "industrial-electrical-equipment": { id: "17842832", alt: "Engineer in high-visibility clothing inspecting an industrial control cabinet" },
  "cables-wires": { id: "12657554", alt: "Assorted insulated cables and wires prepared for termination" },
  "lighting-led": { id: "5581856", alt: "High-output floodlights mounted on a stadium lighting mast" },
  "switches-sockets": { id: "14681225", alt: "Row of white switch and socket outlet plates installed on a wall" },
  "circuit-protection": { id: "257736", alt: "Technician testing a DIN-rail circuit breaker with a voltage tester" },
  "electrical-tools": { id: "33531830", alt: "Electrician taking a voltage reading with a digital multimeter" },
  "power-distribution": { id: "28265032", alt: "Wall-mounted electrical meters and distribution equipment with color-coded wiring" },
};

const PRODUCTS = [
  { slug: "din-rail-miniature-circuit-breaker", category: "circuit-protection", id: "28950842", focus: "centre", alt: "Row of DIN-rail miniature circuit breakers with color-coded wiring" },
  { slug: "molded-case-circuit-breaker-100a", category: "circuit-protection", id: "38171183", focus: "centre", alt: "Close-up of an industrial molded case circuit breaker inside a distribution panel" },
  { slug: "ip65-rotary-isolator-switch", category: "circuit-protection", id: "8381832", focus: "attention", alt: "Wall-mounted IP65 rotary isolator switch enclosure beside a control panel" },
  { slug: "xhhw-2-building-wire-spool", category: "cables-wires", id: "17264228", focus: "centre", alt: "Wooden spool wound with heavy-duty building wire" },
  { slug: "liquid-tight-flexible-conduit", category: "cables-wires", id: "6156593", focus: "centre", alt: "Coil of gray liquid-tight flexible conduit" },
  { slug: "heavy-duty-extension-cord-25ft", category: "cables-wires", id: "3541555", focus: "centre", alt: "Coiled yellow heavy-duty extension cord on a blue background" },
  { slug: "tri-rated-panel-wire-kit", category: "cables-wires", id: "17072947", focus: "centre", alt: "Colored tri-rated panel wires crossing on a dark background" },
  { slug: "cat6-patch-cables-10-pack", category: "cables-wires", id: "2881229", focus: "centre", alt: "Aqua Cat6 patch cables connected to a network switch" },
  { slug: "lumen-core-a19-led-bulb", category: "lighting-led", id: "29744511", focus: "centre", alt: "LumenCore A19 LED bulb on a clean white background" },
  { slug: "lumen-core-t-shape-led-bulb", category: "lighting-led", id: "29744516", focus: "centre", alt: "LumenCore T-shape LED bulb standing upright on a white background" },
  { slug: "heritage-led-filament-bulb", category: "lighting-led", id: "2044447", focus: "attention", alt: "Glowing Edison-style LED filament bulb against a dark blue background" },
  { slug: "contractor-led-bulb-pack", category: "lighting-led", id: "383838", focus: "centre", alt: "Bulk collection of white contractor-grade LED bulbs" },
  { slug: "edge-series-switched-double-socket", category: "switches-sockets", id: "3615711", focus: "attention", alt: "White switched double wall socket with rocker switches installed on a wall" },
  { slug: "ip44-surface-mount-switch", category: "switches-sockets", id: "14129562", focus: "centre", alt: "Surface-mounted white wall switches with conduit on a white wall" },
  { slug: "lumatouch-smart-light-switch", category: "switches-sockets", id: "7111158", focus: "centre", alt: "White touch-control smart light switch with LED indicator" },
  { slug: "edge-series-rocker-switch", category: "switches-sockets", id: "3615719", focus: "attention", alt: "Minimal white single-gang rocker switch plate on a white wall" },
  { slug: "vx-820-digital-multimeter", category: "electrical-tools", id: "5806812", focus: "attention", alt: "Yellow VX-820 digital multimeter showing a 0.00 display reading" },
  { slug: "vx-cm60-clamp-meter", category: "electrical-tools", id: "772444", focus: "centre", alt: "Close-up of the rotary dial and jaw release of a red clamp meter" },
  { slug: "vde-insulated-pliers-set", category: "electrical-tools", id: "5853935", focus: "centre", alt: "Two piece VDE insulated pliers set with red and orange grips" },
  { slug: "installation-test-kit", category: "electrical-tools", id: "6349399", focus: "centre", alt: "Electrical installation test kit with multimeter, test leads, pliers and circuit breakers on a white background" },
  { slug: "ip65-surface-distribution-enclosure", category: "power-distribution", id: "13785838", focus: "centre", alt: "White IP65 surface-mounted electrical distribution enclosure on a wall" },
  { slug: "24-way-distribution-board", category: "power-distribution", id: "35573433", focus: "centre", alt: "24-way distribution board fitted with rows of circuit breakers and busbars" },
  { slug: "surge-protected-power-strip", category: "power-distribution", id: "33813267", focus: "attention", alt: "Hand holding a white surge-protected power strip against warm bokeh lights" },
  { slug: "main-distribution-switchboard", category: "power-distribution", id: "33706880", focus: "centre", alt: "Row of low-voltage main distribution switchgear cabinets in an electrical room" },
  { slug: "motor-control-panel-15kw", category: "industrial-electrical-equipment", id: "28942196", focus: "centre", alt: "Open industrial motor control panel with breakers, relays and color-coded wiring" },
  { slug: "interface-relay-module", category: "industrial-electrical-equipment", id: "19841115", focus: "centre", alt: "Row of industrial interface relay modules wired in a control cabinet" },
  { slug: "right-angle-gear-motor", category: "industrial-electrical-equipment", id: "34194564", focus: "attention", alt: "Compact right-angle gear motor with metal gearbox on a workbench" },
  { slug: "hybrid-solar-inverter-5kw", category: "industrial-electrical-equipment", id: "37929911", focus: "centre", alt: "Wall-mounted hybrid solar inverter with battery storage in a utility room" },
];

const EDITORIAL = [
  { name: "hero", id: "6519918", w: 1400, h: 1600, focus: "centre", alt: "Technician switching a breaker inside a dark electrical panel" },
  { name: "about-engineer", id: "21812143", w: 1400, h: 1050, focus: "centre", alt: "Electrical engineer in a blue hard hat inspecting a large distribution panel" },
  { name: "about-field", id: "9679179", w: 1200, h: 1500, focus: "centre", alt: "Technician working on a circuit breaker panel with a handheld tester" },
  { name: "cta-technician", id: "17842832", w: 1600, h: 1000, focus: "attention", alt: "Engineer in high-visibility clothing servicing an industrial control cabinet" },
];

async function ensureDirs() {
  for (const dir of ["products", "categories", "applications", "editorial"]) {
    await fs.mkdir(path.join(OUT, dir), { recursive: true });
  }
}

async function productImage(id, focus, width, height, quality = 84) {
  const file = path.join(SRC, `${id}.jpg`);
  return sharp(file)
    .rotate()
    .resize(width, height, { fit: "cover", position: focus })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
}

async function detailCrop(id, focus, width = 1200, height = 1500, zoom = 1.35) {
  const file = path.join(SRC, `${id}.jpg`);
  const bigW = Math.round(width * zoom);
  const bigH = Math.round(height * zoom);
  const zoomed = await sharp(file)
    .rotate()
    .resize(bigW, bigH, { fit: "cover", position: focus })
    .toBuffer();
  const left = Math.round((bigW - width) / 2);
  const top = Math.round((bigH - height) / 2);
  return sharp(zoomed).extract({ left, top, width, height }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

await ensureDirs();

for (const product of PRODUCTS) {
  const dir = path.join(OUT, "products", product.slug);
  await fs.mkdir(dir, { recursive: true });
  const main = await productImage(product.id, product.focus, 1200, 1500);
  await fs.writeFile(path.join(dir, "1.jpg"), main);
  const detail = await detailCrop(product.id, product.focus);
  await fs.writeFile(path.join(dir, "2.jpg"), detail);
}

for (const [slug, meta] of Object.entries(CATEGORY_APPLICATION)) {
  const buf = await productImage(meta.id, "centre", 1200, 1500);
  await fs.writeFile(path.join(OUT, "applications", `${slug}.jpg`), buf);
}
const altPowerApp = await productImage("28265032", "centre", 1200, 1500);
await fs.writeFile(path.join(OUT, "applications", "power-distribution-alt.jpg"), altPowerApp);

for (const [slug, meta] of Object.entries(CATEGORY_EDITORIAL)) {
  const buf = await productImage(meta.id, slug === "electrical-tools" ? "attention" : "centre", 1200, 900, 83);
  await fs.writeFile(path.join(OUT, "categories", `${slug}.jpg`), buf);
}

for (const item of EDITORIAL) {
  const buf = await productImage(item.id, item.focus, item.w, item.h, 83);
  await fs.writeFile(path.join(OUT, "editorial", `${item.name}.jpg`), buf);
}

// Compact library of real photos available to admin-created products.
const library = [
  ...PRODUCTS.map((p) => ({ id: p.id, src: `/images/products/${p.slug}/1.jpg`, label: p.slug, focus: p.focus })),
  ...Object.entries(CATEGORY_EDITORIAL).map(([slug, meta]) => ({
    id: meta.id,
    src: `/images/library/${slug}.jpg`,
    label: `category-${slug}`,
    focus: "centre",
  })),
];
await fs.mkdir(path.join(OUT, "library"), { recursive: true });
for (const [slug, meta] of Object.entries(CATEGORY_EDITORIAL)) {
  const buf = await productImage(meta.id, "centre", 1200, 1500);
  await fs.writeFile(path.join(OUT, "library", `${slug}.jpg`), buf);
}
await fs.writeFile(path.join(OUT, "library", "manifest.json"), JSON.stringify(library, null, 2));

console.log(`Processed ${PRODUCTS.length} product image sets, ${Object.keys(CATEGORY_EDITORIAL).length} categories, ${EDITORIAL.length} editorial images.`);
