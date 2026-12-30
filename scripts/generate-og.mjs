import { chromium } from "@playwright/test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function dataUrl(filePath, mime) {
  return `data:${mime};base64,${readFileSync(path.join(root, filePath)).toString("base64")}`;
}

const archivo = dataUrl(
  "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  "font/woff2",
);
const manrope = dataUrl(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  "font/woff2",
);
const heroImage = "public/images/editorial/hero.jpg";

if (!existsSync(path.join(root, heroImage))) {
  throw new Error(`Missing Open Graph source image: ${heroImage}`);
}
const hero = dataUrl(heroImage, "image/jpeg");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Archivo'; src: url(${archivo}) format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; font-style: normal; font-display: block; }
@font-face { font-family: 'Manrope'; src: url(${manrope}) format('woff2'); font-weight: 200 800; font-style: normal; font-display: block; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #f1eee5; color: #161916; font-family: 'Manrope', sans-serif; position: relative; }
.guides { position: absolute; inset: 0; background-image: linear-gradient(to right, rgba(22, 25, 22, 0.05) 1px, transparent 1px); background-size: calc(100% / 6) 100%; }
.announce { position: relative; z-index: 2; height: 44px; background: #161916; color: #c8c4b8; display: flex; align-items: center; justify-content: space-between; padding: 0 56px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.announce-left { display: flex; align-items: center; gap: 10px; color: #fbfaf5; }
.announce-dot { width: 8px; height: 8px; background: #ff6b3d; }
.frame { position: relative; z-index: 1; height: 586px; padding: 24px 56px 22px; display: flex; flex-direction: column; }
.masthead { display: flex; align-items: center; justify-content: space-between; padding-bottom: 15px; border-bottom: 1px solid rgba(22, 25, 22, 0.22); }
.brand { display: flex; align-items: center; gap: 12px; }
.brand-mark { width: 42px; height: 42px; display: block; }
.brand-copy { display: flex; flex-direction: column; }
.brand-name { font-family: 'Archivo', sans-serif; font-stretch: 86%; font-weight: 800; font-size: 29px; line-height: 0.95; letter-spacing: -0.035em; }
.brand-name .edge { color: #bf350d; }
.brand-sub { margin-top: 5px; font-size: 8.5px; font-weight: 800; letter-spacing: 0.24em; text-transform: uppercase; color: #626057; }
.tagline { text-align: right; }
.tagline-title { font-family: 'Archivo', sans-serif; font-stretch: 88%; font-weight: 800; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; }
.tagline-sub { margin-top: 4px; font-size: 9.5px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #626057; }
.main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.95fr); gap: 48px; padding-top: 24px; }
.left { display: flex; flex-direction: column; min-width: 0; }
.kicker { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #626057; }
.kicker-square { width: 7px; height: 7px; background: #bf350d; }
h1 { margin-top: 12px; font-family: 'Archivo', sans-serif; font-stretch: 68%; font-weight: 800; font-size: 104px; line-height: 0.83; letter-spacing: -0.02em; text-transform: uppercase; }
h1 .accent { color: #bf350d; }
.lead { margin-top: 17px; max-width: 530px; font-size: 16.5px; line-height: 1.52; font-weight: 500; color: #3d3c37; }
.stats { margin-top: auto; width: 520px; max-width: 100%; border-top: 1px solid rgba(22, 25, 22, 0.24); display: grid; grid-template-columns: repeat(3, 1fr); padding-top: 13px; }
.stat { padding-right: 12px; }
.stat + .stat { border-left: 1px solid rgba(22, 25, 22, 0.18); padding-left: 22px; }
.stat-value { font-family: 'Archivo', sans-serif; font-stretch: 68%; font-weight: 800; font-size: 43px; line-height: 0.9; letter-spacing: -0.015em; }
.stat-label { margin-top: 7px; font-size: 8.5px; font-weight: 800; line-height: 1.3; letter-spacing: 0.12em; text-transform: uppercase; color: #626057; }
.right { min-width: 0; min-height: 0; padding: 0 11px 11px 0; }
.photo-card { position: relative; height: 100%; padding: 8px; background: #fbfaf5; border: 1px solid #161916; box-shadow: 11px 11px 0 0 #d5d0c2; }
.photo { position: relative; height: 100%; overflow: hidden; background: #222421; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 58% center; display: block; }
.photo-rail { position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: #e84a1c; z-index: 2; }
.photo-tag { position: absolute; left: 16px; top: 16px; z-index: 3; display: inline-flex; align-items: center; gap: 8px; background: #fbfaf5; padding: 8px 11px; font-size: 8.5px; font-weight: 800; line-height: 1; letter-spacing: 0.1em; text-transform: uppercase; color: #161916; }
.photo-tag-dot { width: 6px; height: 6px; background: #bf350d; }
.photo-caption { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; padding: 54px 22px 20px 24px; background: linear-gradient(180deg, rgba(22, 25, 22, 0) 0%, rgba(22, 25, 22, 0.88) 46%, #161916 100%); border-top: 3px solid #e84a1c; color: #fbfaf5; }
.caption-kicker { font-size: 8.5px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: #ff6b3d; }
.caption-title { margin-top: 8px; font-family: 'Archivo', sans-serif; font-stretch: 72%; font-weight: 800; font-size: 27px; line-height: 0.95; letter-spacing: -0.01em; text-transform: uppercase; }
.caption-sub { margin-top: 8px; font-size: 10.5px; line-height: 1.4; font-weight: 500; color: #c8c4b8; }
.footer { margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(22, 25, 22, 0.22); display: flex; align-items: center; justify-content: space-between; font-size: 9.5px; font-weight: 800; line-height: 1; letter-spacing: 0.12em; text-transform: uppercase; color: #626057; }
.footer-left { display: flex; align-items: center; gap: 9px; color: #161916; }
.footer-dot { width: 7px; height: 7px; background: #bf350d; }
</style>
</head>
<body>
  <div class="guides"></div>
  <div class="announce">
    <span class="announce-left"><span class="announce-dot"></span>Free standard shipping on orders over $250</span>
    <span>Demo store — no real orders or payments</span>
  </div>
  <div class="frame">
    <div class="masthead">
      <div class="brand">
        <svg class="brand-mark" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="36" height="36" fill="#161916"/>
          <rect x="0" y="0" width="5" height="36" fill="#e84a1c"/>
          <path d="M23.4 5.5 12.2 19.1h6.9l-2.8 11.4 12.1-15.6h-7.1l2.1-9.4Z" fill="#ff6b3d"/>
          <path d="M8 31h24" stroke="#fbfaf5" stroke-opacity="0.35" stroke-width="1"/>
        </svg>
        <div class="brand-copy">
          <div class="brand-name">Volt<span class="edge">Edge</span></div>
          <div class="brand-sub">Electrical Supply</div>
        </div>
      </div>
      <div class="tagline">
        <div class="tagline-title">Power the next install.</div>
        <div class="tagline-sub">Portfolio demo · Next.js storefront</div>
      </div>
    </div>

    <div class="main">
      <div class="left">
        <p class="kicker"><span class="kicker-square"></span>Trade &amp; industrial supply · Est. for the trades</p>
        <h1>The current<br><span class="accent">standard.</span></h1>
        <p class="lead">Spec-first electrical supplies for the people who keep buildings, workshops and job sites running.</p>
        <div class="stats">
          <div class="stat">
            <div class="stat-value">28</div>
            <div class="stat-label">Curated products</div>
          </div>
          <div class="stat">
            <div class="stat-value">7</div>
            <div class="stat-label">Categories</div>
          </div>
          <div class="stat">
            <div class="stat-value">8</div>
            <div class="stat-label">Specialist brands</div>
          </div>
        </div>
      </div>

      <div class="right">
        <div class="photo-card">
          <div class="photo">
            <img src="${hero}" alt="">
            <div class="photo-rail"></div>
            <div class="photo-tag"><span class="photo-tag-dot"></span>Panel photo / field use</div>
            <div class="photo-caption">
              <div class="caption-kicker">Built for the trades</div>
              <div class="caption-title">Spec upfront.<br>No guesswork.</div>
              <div class="caption-sub">Fictional brand · local-only storefront, cart, accounts and admin.</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="footer">
      <span class="footer-left"><span class="footer-dot"></span>VoltEdge — Electrical supplies for serious work</span>
      <span>voltedge.example · Interactive demo</span>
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
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('800 104px "Archivo"'),
      document.fonts.load('500 16.5px "Manrope"'),
      document.fonts.load('800 10px "Manrope"'),
    ]);
  });
  const fontsReady = await page.evaluate(
    () => document.fonts.check('800 104px "Archivo"') && document.fonts.check('500 16.5px "Manrope"'),
  );
  if (!fontsReady) {
    throw new Error("Open Graph fonts failed to load");
  }
  const buffer = await page.screenshot({ type: "jpeg", quality: 92 });
  const outPath = path.join(root, "public", "images", "og-image.jpg");
  writeFileSync(outPath, buffer);
  console.log(`Wrote ${path.relative(root, outPath)} (${buffer.length} bytes)`);
} finally {
  if (browser) await browser.close();
}
