# VoltEdge — Electrical Supply E-commerce Demo

A premium, production-quality e-commerce portfolio demo for **VoltEdge**, a fictional electrical supply brand serving contractors, facility teams, and industrial buyers. The storefront, catalog, cart, demo checkout, customer accounts, and admin tools run entirely in the browser against a seeded catalog — no backend, paid APIs, or real payments are required.

> **Demo only:** VoltEdge is fictional. All products, prices, specifications, reviews, orders, and account data are illustrative. Nothing here processes real payments, sends email, or fulfills orders.

![Homepage](docs/screenshots/home.jpg)

## Screenshots

All 22 desktop (1440×900) and mobile (390×844, 2× DPR) captures live in [`docs/screenshots/`](docs/screenshots/) and can be regenerated with `npm run screenshots`.

| Storefront | Admin |
| --- | --- |
| ![Homepage](docs/screenshots/home.jpg) | ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) |
| ![Shop catalog](docs/screenshots/shop.jpg) | ![Admin products](docs/screenshots/admin-products.jpg) |
| ![Product detail](docs/screenshots/product.jpg) | ![Admin order detail](docs/screenshots/admin-order-detail.jpg) |
| ![Cart](docs/screenshots/cart.jpg) | ![Account overview](docs/screenshots/account-overview.jpg) |
| ![Checkout](docs/screenshots/checkout.jpg) | ![Order confirmation](docs/screenshots/order-confirmation.jpg) |
| ![Sign in](docs/screenshots/sign-in.jpg) | ![Admin product form](docs/screenshots/admin-product-form.jpg) |

Mobile captures: [`mobile-home.jpg`](docs/screenshots/mobile-home.jpg), [`mobile-shop.jpg`](docs/screenshots/mobile-shop.jpg), [`mobile-product.jpg`](docs/screenshots/mobile-product.jpg). Content pages: [`brands.jpg`](docs/screenshots/brands.jpg), [`about.jpg`](docs/screenshots/about.jpg), [`faq.jpg`](docs/screenshots/faq.jpg), [`shipping-returns.jpg`](docs/screenshots/shipping-returns.jpg), [`image-credits.jpg`](docs/screenshots/image-credits.jpg), [`account-orders.jpg`](docs/screenshots/account-orders.jpg), [`admin-orders.jpg`](docs/screenshots/admin-orders.jpg).

## Features

### Storefront
- 55-page App Router build with a responsive, editorial visual system (navy, slate, amber; Sora + Manrope), skip link, focus states, and reduced-motion support.
- Curated seed catalog: **28 products**, **7 categories**, **8 brands**, **12 sample orders**.
- Homepage hero, category tiles, featured products, brand rail, trade-offer cards, editorial panels, and newsletter form.
- Shop catalog with URL-backed search, category/brand/availability/price filters, sorting, pagination, removable filter chips, and live result counts.
- Product pages with image gallery, sale/stock badges, demo ratings, specs, features, related products, and quantity stepper.
- Global `Ctrl K` search dialog, category mega-menu, mobile navigation drawer, cart count badge, and branded 404 page.

### Cart, checkout, and orders
- Persistent browser cart with quantity controls (max 99 per line), stock checks, promo codes, shipping progress, and tax calculations.
- One promo code at a time: `VOLT10` (10% off), `POWER25` ($25 off orders $200+), `FREESHIP` (free standard shipping).
- Shipping: Standard $24.99 (free when discounted merchandise is $250+), Express $49.99; 8.25% demo tax on discounted merchandise.
- Guest or signed-in checkout with contact details, shipping address, shipping method, and order notes. Every total is revalidated when the order is placed.
- Order confirmation with receipt details; stock is decremented, prices are snapshotted, and order history is updated.

### Customer accounts and admin
- Local demo registration, sign-in/out, profile editing, saved address book, and order history with order detail pages.
- Customer auth is separate from admin auth, so both sessions can coexist.
- Admin demo with dashboard metrics, 7-day revenue chart, inventory alerts, product creation/editing/deletion, image-library picker, order search/status filters, and status history updates.
- Order status changes never alter stock; deleting a product removes it from carts while preserving order snapshots.
- "Reset demo data" restores the seeded catalog, users, orders, and sessions in the browser.

### SEO, accessibility, and content
- Content pages for Brands, About, FAQ, Shipping & Returns, and Image Credits.
- Metadata, canonicals, Open Graph/Twitter tags, generated OG image, `robots.txt`, 42-entry `sitemap.xml`, manifest, and SVG icon.
- Indexability policy: indexable storefront/content pages; filtered/search/sorted/paginated catalog URLs and transactional/account/admin pages are `noindex, follow`.
- JSON-LD: Organization/WebSite, Product/Offer, CollectionPage/ItemList, FAQPage, and BreadcrumbList. Demo ratings/reviews are intentionally excluded from review markup.
- WCAG 2.2 A/AA automated coverage with axe-core across public, cart/checkout, account, and admin pages.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 6 strict |
| Styling | Tailwind CSS v4, custom design tokens in `src/app/globals.css`, Fontsource Sora + Manrope |
| State | Zustand 5 with `localStorage` persistence (`voltedge-demo-v1`) |
| Forms & validation | React Hook Form, Zod 4, `@hookform/resolvers` |
| UI | Lucide icons, custom accessible modal/toast primitives |
| Unit tests | Vitest 5 (57 tests) |
| E2E / a11y | Playwright 1.66 + system Chrome, `@axe-core/playwright` (46 tests incl. 25 axe scans) |
| Images | Pexels stock photography processed locally with `sharp`; generated OG image |

## Getting started

**Prerequisites:** Node.js 20.9+ (developed on Node 24.19), npm, and Google Chrome for Playwright and screenshot capture. Add Playwright browsers only if you remove `channel: "chrome"` from the config.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Production build:

```bash
npm run build
npm run start
```

Optional environment configuration — copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`NEXT_PUBLIC_SITE_URL` controls canonical URLs, Open Graph URLs, JSON-LD, `sitemap.xml`, and `robots.txt`. It is read at build time, so rebuild after changing it. The default `http://localhost:3000` is used throughout the demo and tests.

## Demo credentials and data

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| Customer | `demo@voltedge.example` | `VoltDemo2026!` | `/sign-in` → cart, checkout prefills, account overview, 4 seeded orders, saved addresses |
| Admin | `admin@voltedge.example` | `AdminDemo2026!` | `/admin/sign-in` → dashboard, products, orders, reset demo data |

- Customer and admin sessions are independent. Use the **Fill demo credentials** / **Fill admin credentials** buttons on the sign-in forms.
- New customer accounts can be registered locally; data is stored only in this browser's `localStorage`.
- Seed products include 28 listings across categories such as Circuit Protection, Cables & Wires, Lighting & LED, Switches & Sockets, Electrical Tools, Power Distribution, and Industrial Electrical Equipment.
- Stock edge cases: **Right-Angle Gear Motor, 0.37kW, 3-Phase** is out of stock; a few items have 5 or fewer units to trigger inventory alerts.
- Primary demo path: `/product/din-rail-miniature-circuit-breaker`.

### Suggested demo walkthrough

1. Browse `/shop`, apply filters/search, open the DIN-rail circuit breaker, and add it to the cart.
2. In `/cart`, apply `VOLT10`, then continue to checkout, choose Express shipping, and place a demo order.
3. Sign in as the customer to view the new order under `/account/orders`.
4. Sign in as the admin to see updated stock/metrics, edit a product, and change an order status.
5. Use **Reset demo data** on the admin dashboard to restore the seed state.

## Testing and verification

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint across app, tests, and scripts |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest unit tests (pricing, catalog, orders, store) |
| `npm run build` | Production Next.js build |
| `npm run verify` | `lint` → `typecheck` → unit tests → production build |
| `npm run test:e2e` | Playwright functional, SEO, and axe accessibility suite |
| `npm run screenshots` | Captures 22 screenshots into `docs/screenshots/` |

- **Playwright prerequisites:** run `npm run build` first; `playwright.config.ts` starts the production server on port `3100` via `npm run start -- -p 3100`. Override with `PORT` and `PLAYWRIGHT_BASE_URL` if needed. The suite uses installed Chrome and runs headless with one worker per file group.
- **Screenshots prerequisite:** start the production server on port `3000` (`npm run build && npm run start`), then run `npm run screenshots` in another terminal. Set `SCREENSHOT_BASE_URL` to target another URL.
- **Latest verification (2026-12-30):**
  - `npm run verify` passed: ESLint clean, TypeScript clean, **57/57 unit tests**, production build of **55 pages**.
  - `npx playwright test` passed: **46/46 tests** — 21 functional/SEO checks and **25 axe WCAG 2.2 A/AA scans**.
  - `npm run screenshots` passed: **22/22 captures**, ~2 MB total.
  - Axe scans reported zero violations after contrast-token and accessible-name fixes.

## Project structure

```text
src/
  app/                 App Router pages, metadata, sitemap, robots, manifest, icon
  components/
    account/           Auth forms, account layout, orders, addresses, profile
    admin/             Admin shell, dashboard, products, orders, image picker
    cart/              Cart page, summary, promo form
    catalog/           Shop browser, filters, sorting, pagination
    checkout/          Checkout flow and confirmation
    layout/            Header, mega-menu, mobile nav, search dialog, footer
    product/           Product card, gallery, detail, specs, reviews
    providers/         Toast provider
    seo/               JSON-LD components
    ui/                Button, input, badge, modal, rating, logo, etc.
  data/                Seed products, categories, brands, orders, users, content, credits
  lib/                 Pricing, orders, catalog queries, validation, SEO, formatting
  store/               Persisted Zustand demo store
  types/               Shared TypeScript types
scripts/               Image preparation, OG generation, screenshot capture
tests/
  unit/                Vitest domain/store tests (57)
  e2e/                 Playwright functional, SEO, and axe specs (46)
docs/
  PROGRESS.md          Delivery checkpoint and verification log
  screenshots/         22 generated portfolio screenshots
public/images/         Optimized product, category, editorial, and application imagery
```

Key routes: `/`, `/shop`, `/categories/[slug]`, `/product/[slug]`, `/brands`, `/about`, `/faq`, `/shipping-returns`, `/image-credits`, `/cart`, `/checkout`, `/order-confirmation`, `/sign-in`, `/register`, `/account/*`, `/admin/*`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`.

## Accessibility and SEO notes

- Every page includes a **Skip to main content** link, semantic landmarks, visible focus styles, and labelled form controls.
- Light-surface `text-slate-500` and `text-amber-600` tokens are overridden in `globals.css` to meet WCAG AA contrast; `text-slate-400` is reserved for dark surfaces and decorative icons. The normal logo accent uses `text-amber-700`.
- Rating stars use `role="img"`; the active-filter group uses `role="group"`; the cart link announces its item count; the logo wordmark and tagline expose a readable accessible name.
- Axe scans run with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a`, and `wcag22aa` tags.
- `sitemap.xml`, `robots.txt`, metadata, and structured data are generated from the seeded catalog/data at build time. Browser-local admin edits never change server-rendered SEO output.

## Images and credits

- Product, category, application, and editorial photography comes from Pexels under the [Pexels License](https://www.pexels.com/license/) and is credited in [`CREDITS.md`](CREDITS.md) and on `/image-credits`.
- Source images were downloaded, cropped, resized, and converted to WebP locally with `sharp`; helper scripts are in `scripts/`.
- The VoltEdge wordmark, icon, OG design, product copy, and UI illustrations are original to this fictional demo. No real brand affiliation is implied.

## Known limitations

- **Browser-only persistence:** catalog edits, accounts, cart, and orders live in `localStorage`; clearing storage or switching browsers starts fresh. There is no multi-user or server sync.
- **Not real authentication:** demo passwords are hashed/obfuscated locally only for realism. Do not reuse real credentials.
- **No real commerce:** checkout is a simulation; no payment gateway, email, tax remittance, shipping carrier, or inventory service is connected.
- **SEO reflects seed data:** admin changes are client-side only and do not affect canonical metadata, JSON-LD, sitemap, or robots output.
- **Representative imagery and demo content:** photos show similar electrical equipment, not VoltEdge products; specifications, ratings, reviews, prices, and inventory are illustrative. Product pages note regional compatibility considerations for international standards.
- **Canonical host:** defaults to `http://localhost:3000`; set `NEXT_PUBLIC_SITE_URL` and rebuild before any public hosting so canonical/OG/sitemap URLs point to the real origin.
- **Browser dependency:** Playwright and screenshot scripts target installed Google Chrome (`channel: "chrome"`), not bundled Chromium.
