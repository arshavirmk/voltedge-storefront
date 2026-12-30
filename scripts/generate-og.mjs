import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function dataUrl(filePath, mime) {
  return `data:${mime};base64,${readFileSync(path.join(root, filePath)).toString("base64")}`;
}

const sora = dataUrl("node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2", "font/woff2");
const manrope = dataUrl("node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2", "font/woff2");

const tiles = [
  { src: "/images/products/din-rail-miniature-circuit-breaker/1.jpg", label: "Circuit protection" },
  { src: "/images/products/vx-820-digital-multimeter/1.jpg", label: "Test instruments" },
  { src: "/images/products/lumen-core-a19-led-bulb/1.jpg", label: "Lighting & LED" },
  { src: "/images/products/main-distribution-switchboard/1.jpg", label: "Power distribution" },
].map((tile) => ({ ...tile, url: dataUrl(`public${tile.src}`, "image/jpeg") }));

const tileMarkup = tiles
  .map(
    (tile) =>
      `<div class="tile"><img src="${tile.url}" alt=""><span class="tag">${tile.label}</span></div>`,
  )
  .join("");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Sora'; src: url(${sora}) format('woff2'); font-weight: 100 800; font-style: normal; }
@font-face { font-family: 'Manrope'; src: url(${manrope}) format('woff2'); font-weight: 200 800; font-style: normal; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { font-family: 'Manrope', sans-serif; background: #071525; color: #fff; position: relative; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px); background-size: 48px 48px; }
.glow-a { position: absolute; right: -120px; top: -160px; width: 620px; height: 620px; border-radius: 999px; background: radial-gradient(circle, rgba(251,191,36,0.22), rgba(251,191,36,0) 70%); }
.glow-b { position: absolute; left: -160px; bottom: -220px; width: 540px; height: 540px; border-radius: 999px; background: radial-gradient(circle, rgba(56,189,248,0.12), rgba(56,189,248,0) 70%); }
.frame { position: relative; width: 1200px; height: 630px; padding: 52px 58px 44px 60px; display: flex; gap: 44px; }
.left { width: 650px; display: flex; flex-direction: column; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 13px; }
.logo-box { width: 46px; height: 46px; border-radius: 12px; background: #FBBF24; display: flex; align-items: center; justify-content: center; }
.brand-name { font-family: 'Sora'; font-weight: 800; font-size: 25px; letter-spacing: -0.03em; line-height: 1; }
.brand-sub { font-size: 10.5px; font-weight: 800; letter-spacing: 0.22em; color: #94A3B8; text-transform: uppercase; margin-top: 4px; }
.eyebrow { display: inline-flex; align-items: center; gap: 10px; font-size: 12.5px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: #FBBF24; }
.eyebrow .dot { width: 8px; height: 8px; border-radius: 999px; background: #FBBF24; }
h1 { font-family: 'Sora'; font-weight: 800; font-size: 71px; line-height: 0.99; letter-spacing: -0.045em; margin-top: 16px; }
h1 .accent { color: #FBBF24; }
.lead { margin-top: 18px; font-size: 18.5px; line-height: 1.5; color: #CBD5E1; max-width: 560px; font-weight: 500; }
.chips { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 20px; }
.chip { padding: 7px 13px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.06); font-size: 12.5px; font-weight: 700; color: #E2E8F0; }
.chip.amber { border-color: rgba(251,191,36,0.38); color: #FDE68A; background: rgba(251,191,36,0.1); }
.foot { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 13px; font-size: 12.5px; font-weight: 600; color: #94A3B8; }
.foot strong { color: #E2E8F0; font-weight: 800; }
.right { position: relative; flex: 1; height: 100%; }
.mosaic { position: absolute; inset: 4px 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 13px; }
.tile { border-radius: 18px; overflow: hidden; border: 1px solid rgba(255,255,255,0.16); background: #0F2138; position: relative; }
.tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.tile::after { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(7,21,37,0) 50%, rgba(7,21,37,0.72)); }
.tag { position: absolute; left: 11px; bottom: 11px; z-index: 2; padding: 5px 10px; border-radius: 999px; background: rgba(7,21,37,0.78); border: 1px solid rgba(255,255,255,0.16); font-size: 11px; font-weight: 700; letter-spacing: 0.01em; color: #F1F5F9; }
.sticker { position: absolute; right: -10px; bottom: -11px; z-index: 3; background: #FBBF24; color: #071525; border-radius: 12px; padding: 11px 15px; font-family: 'Sora'; font-weight: 800; font-size: 13.5px; letter-spacing: -0.01em; transform: rotate(-2deg); box-shadow: 0 18px 36px -12px rgba(0,0,0,0.6); }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="glow-a"></div>
  <div class="glow-b"></div>
  <div class="frame">
    <div class="left">
      <div class="brand">
        <div class="logo-box">
          <svg width="24" height="24" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M22.9 6.5 10.2 22.9h7.9L16.6 33.5 29.8 16.8h-8L22.9 6.5Z" fill="#071525"/></svg>
        </div>
        <div>
          <div class="brand-name">VoltEdge</div>
          <div class="brand-sub">Electrical Supply</div>
        </div>
      </div>

      <div>
        <div class="eyebrow"><span class="dot"></span>Electrical supply storefront demo</div>
        <h1>Electrical supplies for <span class="accent">serious work.</span></h1>
        <p class="lead">Spec-first products, real promo logic and a complete demo checkout — built end to end in the browser.</p>
        <div class="chips">
          <span class="chip">28 demo products</span>
          <span class="chip">7 categories</span>
          <span class="chip">8 specialist brands</span>
          <span class="chip amber">Fictional brand · local-only data</span>
        </div>
      </div>

      <div class="foot">
        <span><strong>Storefront</strong> · Cart · Checkout · Accounts · Admin</span>
        <span>voltedge.example (demo)</span>
      </div>
    </div>

    <div class="right">
      <div class="mosaic">${tileMarkup}</div>
      <div class="sticker">No real orders · no payments</div>
    </div>
  </div>
</body>
</html>`;

let browser;
try {
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const buffer = await page.screenshot({ type: "jpeg", quality: 90 });
  const outPath = path.join(root, "public", "images", "og-image.jpg");
  writeFileSync(outPath, buffer);
  console.log(`Wrote ${path.relative(root, outPath)} (${buffer.length} bytes)`);
} finally {
  if (browser) await browser.close();
}
