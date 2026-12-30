# VoltEdge — Electrical Supply E-commerce Demo

**A portfolio-grade, browser-only e-commerce experience for a fictional electrical supply brand.**

`Next.js 16` · `React 19` · `TypeScript 6` · `Tailwind CSS 4` · `Zustand 5` · `Playwright` · `MIT`

VoltEdge is a fictional electrical supply brand serving contractors, facility teams, and industrial buyers. This project explores how a premium, B2B-leaning storefront can pair editorial product storytelling with a complete shopping flow: discovery, product evaluation, cart pricing, simulated checkout, customer accounts, and an admin workspace.

Everything runs in the browser against a typed seed catalog and a persisted Zustand store. There is no backend, database, API key, or external service to configure.

> **Demo notice:** VoltEdge, its brands, products, prices, specifications, reviews, and orders are fictional. Checkout is a simulation. Nothing here processes real payments, sends email, ships products, or stores data on a server. All demo data lives in the visitor's browser.
>
> **Deployment status:** This repository includes a prepared Render Blueprint ([`render.yaml`](render.yaml)) and deployment guide. It has not been deployed.

![VoltEdge homepage](docs/screenshots/home.jpg)

## Table of contents

- [At a glance](#at-a-glance)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Routes](#routes)
- [Demo guide](#demo-guide)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Testing and quality](#testing-and-quality)
- [Accessibility and SEO](#accessibility-and-seo)
- [Deployment on Render](#deployment-on-render)
- [Project structure](#project-structure)
- [Limitations and demo boundaries](#limitations-and-demo-boundaries)
- [Credits and license](#credits-and-license)
- [Author](#author)

## At a glance

| | |
| --- | --- |
| **What it is** | An end-to-end portfolio storefront for a fictional electrical supply brand: catalog, cart, simulated checkout, local accounts, and local admin. |
| **Catalog** | 28 products across 7 categories and 8 brands, plus 12 seeded orders (`VE-10001`–`VE-10012`). |
| **Build** | Next.js App Router; 55-page production build; 42-entry XML sitemap. |
| **State** | Zustand 5 persisted to browser `localStorage` under `voltedge-demo-v1`. No backend, API routes, database, or paid services. |
| **Quality** | 57 Vitest unit tests; 46 Playwright end-to-end tests including 25 axe WCAG 2.2 A/AA scans; zero known dependency vulnerabilities. |
| **Presentation** | 38 screenshots (26 desktop, 12 mobile), documented demo flows, and a full engineering log in [`docs/PROGRESS.md`](docs/PROGRESS.md). |
| **Hosting** | Prepared for Render via [`render.yaml`](render.yaml); not yet deployed. |

## Screenshots

All captures live in [`docs/screenshots/`](docs/screenshots/) and represent the final production build. Desktop is 1440×900; mobile is 390×844 at 2× DPR. Screenshots are captured through real browsing, cart, checkout, account, and admin flows by [`scripts/screenshots.mjs`](scripts/screenshots.mjs), and can be regenerated with `npm run screenshots` against a running server.

### Storefront and discovery (desktop)

| **Homepage** — editorial hero and featured products | **Shop catalog** — filters, search, sorting, and pagination |
| --- | --- |
| ![Homepage with editorial hero and product feature](docs/screenshots/home.jpg) | ![Shop catalog with filters and product grid](docs/screenshots/shop.jpg) |
| **Category** — curated collection and buying guidance | **Product detail** — gallery, specifications, and related products |
| ![Category page for circuit protection](docs/screenshots/category.jpg) | ![Product detail page for a DIN-rail circuit breaker](docs/screenshots/product.jpg) |
| **Search** — global `Ctrl/Cmd K` catalog search | **Cart** — line items, promo code, shipping progress, and totals |
| ![Search dialog with catalog results](docs/screenshots/search.jpg) | ![Shopping cart with line items and order summary](docs/screenshots/cart.jpg) |

### Checkout, accounts, and authentication (desktop)

| **Checkout** — shipping, delivery method, and simulated payment | **Order confirmation** — receipt and next steps |
| --- | --- |
| ![Checkout page with shipping and delivery options](docs/screenshots/checkout.jpg) | ![Order confirmation page and receipt](docs/screenshots/order-confirmation.jpg) |
| **Register** — create a local demo account | **Sign in** — customer demo session |
| ![Customer registration form](docs/screenshots/register.jpg) | ![Customer sign-in page](docs/screenshots/sign-in.jpg) |
| **Account overview** — account summary and shortcuts | **Order history** — customer order list |
| ![Customer account overview](docs/screenshots/account-overview.jpg) | ![Customer order history](docs/screenshots/account-orders.jpg) |
| **Order detail** — status timeline and line items | **Address book** — saved shipping addresses |
| ![Customer order detail page](docs/screenshots/account-order-detail.jpg) | ![Saved address book](docs/screenshots/account-addresses.jpg) |
| **Profile and security** — customer details and password controls | |
| ![Customer profile and security page](docs/screenshots/account-profile.jpg) | |

### Admin workspace (desktop)

| **Admin sign-in** — separate staff session | **Dashboard** — metrics, revenue chart, and inventory alerts |
| --- | --- |
| ![Admin sign-in page](docs/screenshots/admin-sign-in.jpg) | ![Admin dashboard with metrics and charts](docs/screenshots/admin-dashboard.jpg) |
| **Products** — searchable product table | **Product form** — validation and image-library picker |
| ![Admin product list](docs/screenshots/admin-products.jpg) | ![Admin product editing form](docs/screenshots/admin-product-form.jpg) |
| **Orders** — search and status filters | **Order detail** — status history and workflow controls |
| ![Admin order list](docs/screenshots/admin-orders.jpg) | ![Admin order detail page](docs/screenshots/admin-order-detail.jpg) |

### Brand and content pages (desktop)

| **Brands** — manufacturer directory | **About** — brand story and operating principles |
| --- | --- |
| ![Brands page](docs/screenshots/brands.jpg) | ![About page](docs/screenshots/about.jpg) |
| **FAQ** — common questions and answers | **Shipping and returns** — demo policies |
| ![FAQ page](docs/screenshots/faq.jpg) | ![Shipping and returns page](docs/screenshots/shipping-returns.jpg) |
| **Image credits** — Pexels photography attribution | |
| ![Image credits page](docs/screenshots/image-credits.jpg) | |

### Mobile (390×844, 2× DPR)

| **Home** | **Navigation drawer** | **Shop** |
| --- | --- | --- |
| ![Mobile homepage](docs/screenshots/mobile-home.jpg) | ![Mobile navigation drawer](docs/screenshots/mobile-menu.jpg) | ![Mobile shop catalog](docs/screenshots/mobile-shop.jpg) |
| **Product** | **Cart** | **Checkout** |
| ![Mobile product page](docs/screenshots/mobile-product.jpg) | ![Mobile cart](docs/screenshots/mobile-cart.jpg) | ![Mobile checkout](docs/screenshots/mobile-checkout.jpg) |
| **Order confirmation** | **FAQ** | **Sign in** |
| ![Mobile order confirmation](docs/screenshots/mobile-order-confirmation.jpg) | ![Mobile FAQ page](docs/screenshots/mobile-faq.jpg) | ![Mobile sign in](docs/screenshots/mobile-sign-in.jpg) |
| **Account overview** | **Admin dashboard** | **Admin orders** |
| ![Mobile account overview](docs/screenshots/mobile-account.jpg) | ![Mobile admin dashboard](docs/screenshots/mobile-admin-dashboard.jpg) | ![Mobile admin orders](docs/screenshots/mobile-admin-orders.jpg) |

Admin order and product tables scroll horizontally inside their card on small screens; the mobile admin captures intentionally show that inner scroll area rather than compressing the table. Page-level horizontal overflow is zero across the tested responsive routes.

## Features

### Storefront and discovery

- Editorial homepage with hero, category navigation, featured products, trade offers, brand rail, and newsletter signup.
- 28-product catalog with category, brand, availability, and price filters; sorting; pagination; removable filter chips; and live result counts.
- URL-backed catalog state so searches and filters can be shared and restored.
- Product pages with image gallery, stock and sale states, specifications, features, illustrative ratings, and related products.
- Global `Ctrl/Cmd K` search dialog, category mega-menu, mobile navigation drawer, cart count badge, and branded 404 page.
- Five content pages: Brands, About, FAQ, Shipping & Returns, and Image Credits.

### Cart, checkout, and orders

- Persistent browser cart with quantity controls (maximum 99 per line), stock checks, promo codes, shipping progress, and tax calculations.
- One promo code at a time: `VOLT10` (10% off merchandise), `POWER25` ($25 off merchandise of $200+), and `FREESHIP` (free standard shipping).
- Shipping: Standard $24.99, free when discounted merchandise is $250+; Express $49.99. Demo tax is 8.25% of discounted merchandise.
- Guest or signed-in checkout with contact details, shipping address, delivery method, and order notes.
- Order placement revalidates contact and cart stock, snapshots prices, decrements stock, saves the order, and clears the cart.
- Order confirmation page with receipt details and a link into account order history when signed in.

### Customer accounts

- Local registration, sign-in, sign-out, profile editing, password update, saved addresses, and order history/detail pages.
- Customer and admin sessions are stored independently, so both can be active in the same browser.
- Account order history includes orders with a matching user ID plus guest orders placed with the account email.
- Protected account routes redirect visitors to sign in and return them to the requested page afterward.

### Admin workspace

- Dashboard with revenue metrics, a seven-day chart, inventory alerts, and recent orders.
- Product management with creation, editing, deletion, stock and pricing fields, field-level validation, and an image-library picker.
- Order management with search, status filters, status history, and workflow updates.
- Order status changes append history and never alter stock. Deleting a product removes it from carts while preserving order snapshots.
- "Reset demo data" restores the seeded catalog, users, orders, and sessions in the browser.

### Design and interaction

- "Panel Schedule" art direction: graphite ink, warm paper surfaces, signal orange, numbered section markers, hard rules, condensed Archivo display type, and asymmetric photography.
- Responsive layouts from 390px mobile through wide desktop, with a dedicated mobile navigation drawer.
- Restrained CSS-first motion for route entry, reveals, and hover states, with `prefers-reduced-motion` fallbacks.
- Accessible custom modal, toast, form, and navigation primitives.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 6 strict |
| Styling | Tailwind CSS v4, design tokens in `src/app/globals.css`, Fontsource Archivo Variable (display) and Manrope (body), Lucide icons |
| State | Zustand 5 persisted to `localStorage`; pure domain modules in `src/lib/`; money stored in integer cents |
| Forms | React Hook Form 7 + Zod 4 |
| Quality | ESLint 9 (`eslint-config-next`), Vitest 5, Playwright 1.66, `@axe-core/playwright` |
| Assets | 38 Pexels photographs processed locally with `sharp`; generated Open Graph image and SVG icon |
| Runtime | Browser only — no database, server API, authentication provider, or payment processor |

## Architecture

VoltEdge separates server-rendered content from browser-local commerce state:

- **Build-time content:** storefront and content routes, metadata, JSON-LD, Open Graph data, sitemap, and robots rules are generated from typed seed data in `src/data/`.
- **Client-side commerce:** the cart, local accounts, orders, and admin edits live in a single persisted Zustand store keyed `voltedge-demo-v1`. The store uses `skipHydration` and rehydrates on the client to avoid hydration mismatches.
- **Pure domain logic:** pricing, promotions, shipping, tax, catalog queries, order creation, and validation live in `src/lib/` and are covered by Vitest.
- **Browser-only admin:** admin changes affect the local browser store and that visitor's storefront, not server-rendered SEO assets or any shared data.

```mermaid
flowchart LR
  Seed["Typed seed data<br/>src/data"] --> Pages["Next.js App Router<br/>pages, metadata, JSON-LD, sitemap"]
  Seed --> Store["Zustand demo store<br/>persisted to localStorage"]
  UI["Storefront, account and admin UI"] --> Store
  Store --> Logic["Domain modules<br/>pricing, orders, catalog, validation"]
  Logic --> UI
  Pages --> UI
```

## Routes

| Area | Routes |
| --- | --- |
| Storefront | `/`, `/shop`, `/categories/[slug]`, `/product/[slug]`, `/brands`, `/about`, `/faq`, `/shipping-returns`, `/image-credits` |
| Cart and checkout | `/cart`, `/checkout`, `/order-confirmation` |
| Authentication | `/sign-in`, `/register`, `/admin/sign-in` |
| Customer account | `/account`, `/account/orders`, `/account/orders/[id]`, `/account/addresses`, `/account/profile` |
| Admin | `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`, `/admin/orders`, `/admin/orders/[id]` |
| Fallback | Branded 404 page for unknown routes |

## Demo guide

| Role | Email | Password | Entry point |
| --- | --- | --- | --- |
| Customer | `demo@voltedge.example` | `VoltDemo2026!` | `/sign-in` |
| Admin | `admin@voltedge.example` | `AdminDemo2026!` | `/admin/sign-in` |

These credentials are intentionally public demo data. Passwords are locally obfuscated with a non-cryptographic digest for demo realism only; this is **not** real authentication. Never reuse this pattern in a real application.

### Suggested five-minute tour

1. **Browse:** open `/`, explore the category mega-menu, search with `Ctrl/Cmd K`, and filter the catalog at `/shop`.
2. **Shop:** open a product, add it to the cart, apply `VOLT10`, and switch between Standard and Express shipping.
3. **Check out:** complete the simulated checkout as a guest or with the customer demo account; review the confirmation receipt.
4. **Customer account:** sign in as the demo customer to view order history, order detail, saved addresses, and profile settings.
5. **Admin:** sign in at `/admin/sign-in` as the admin, edit or create a product, update an order status, then use "Reset demo data" to restore the seeded state. The admin session is independent of the customer session.

To start fresh manually, clear site data for the app in the browser (or use the admin reset), which removes the `voltedge-demo-v1` `localStorage` entry.

## Getting started

**Prerequisites:** Node.js 24.19.0 (pinned in [`.node-version`](.node-version); Next.js requires 20.9 or newer), npm, and Google Chrome installed for Playwright and screenshot capture.

```bash
git clone https://github.com/arshavirmk/voltedge-storefront.git
cd voltedge-storefront
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production-like local run:

```bash
npm run build
npm run start
```

If port 3000 is already occupied, choose another port with `npm run start -- -p 3001`.

To regenerate the README screenshots, keep a production server running on port 3000 (or set `SCREENSHOT_BASE_URL`) and run:

```bash
npm run screenshots
```

## Configuration

Copy [`.env.example`](.env.example) to `.env.local` only if you need to override the default origin.

| Variable | Required | Default | When read | Purpose |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | `http://localhost:3000` | Build time | Origin used for canonical URLs, Open Graph/Twitter metadata, JSON-LD, `robots.txt`, and `sitemap.xml`. |

`NEXT_PUBLIC_SITE_URL` is inlined into the build. After changing it, rebuild and redeploy. No secrets, API keys, or third-party credentials are required. The application reads or writes no external data services.

## Testing and quality

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint across the repository. |
| `npm run typecheck` | TypeScript strict check with `tsc --noEmit`. |
| `npm run test` | Vitest unit suite: pricing, promotions, shipping, tax, orders, catalog, validation, and store behavior. |
| `npm run test:e2e` | Playwright end-to-end suite; requires a prior `npm run build` and starts its own server on port 3100. |
| `npm run build` | Production build (55 pages). |
| `npm run verify` | Runs lint, typecheck, unit tests, and the production build in sequence. |
| `npm run screenshots` | Regenerates the 38 README screenshots against a running server on port 3000 (or `SCREENSHOT_BASE_URL`). |

### Latest verification

| Check | Result |
| --- | --- |
| ESLint | Clean. |
| TypeScript | Clean. |
| Vitest | 4 test files, **57/57 tests passed**. |
| Playwright | **46/46 tests passed**, including **25 axe WCAG 2.2 A/AA scans** across public, cart/checkout, account, and admin pages. |
| Production build | Succeeded with **55 pages**. |
| Dependency audit | `npm audit`: **0 known vulnerabilities**. |
| Browser and responsive audit | 27 routes × 2 viewports (1440×900 and 390×844, 54 scans): zero horizontal page overflow, zero broken images, and one `h1`, one `main`, and a skip link on every route. Runtime logs showed no unexpected errors; only the expected 404 document response on `/missing-route` and one aborted RSC prefetch during client navigation. |
| Screenshots | **38/38** regenerated (26 desktop + 12 mobile; about 4.1 MB) from real flows. |
| Image metadata | 121 images checked (83 in `public/images/` + 38 in `docs/screenshots/`): no EXIF, XMP, or IPTC metadata. An ICC color profile only is present on 39 generated/OG images. |

The full engineering and verification history — including earlier accessibility and responsive fixes — is recorded in [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Accessibility and SEO

### Accessibility

- Automated axe-core checks target WCAG 2.2 A/AA across public, cart/checkout, account, and admin pages.
- Skip link, semantic landmarks, one primary heading per route, visible focus styles, labeled form controls, and keyboard-operable dialogs and menus.
- Rating stars expose an image role and label; catalog filters use grouped semantics; the cart link announces its item count.
- `prefers-reduced-motion` handling disables route and reveal motion.
- Responsive audits cover every primary public and signed-in route at desktop and mobile widths.

Automated scans and manual browser checks are not a substitute for a formal third-party accessibility audit or assistive-technology testing across every platform.

### SEO

- **Indexable:** `/`, the bare `/shop` URL, `/categories/[slug]`, `/product/[slug]`, `/brands`, `/about`, `/faq`, `/shipping-returns`, and `/image-credits`.
- **`noindex, follow`:** filtered, searched, sorted, offer, and paginated `/shop` URLs (canonicalized to `/shop`), plus all cart, checkout, account, admin, and authentication pages.
- **Sitemap:** 42 `<loc>` entries (7 static + 7 categories + 28 products), generated at build time.
- **Structured data:** Organization/WebSite on the homepage; Product/Offer/BreadcrumbList on product pages; CollectionPage/ItemList/BreadcrumbList on category pages; FAQPage on FAQ; BreadcrumbList on content pages. Demo ratings and reviews are intentionally excluded from review markup.
- **Social assets:** generated Open Graph image at `public/images/og-image.jpg`; product pages use product photography for social sharing.
- **Host-dependent output:** canonical, sitemap, robots, and JSON-LD URLs follow `NEXT_PUBLIC_SITE_URL` at build time. Local admin edits never change these server-rendered assets.

## Deployment on Render

> **Status:** Prepared, not deployed. The repository contains [`render.yaml`](render.yaml), but no Render service or live URL has been created.

The Blueprint defines one Node web service:

| Setting | Value |
| --- | --- |
| Service type / runtime | Web Service / Node |
| Service name | `voltedge-storefront` |
| Node.js version | `24.19.0`, pinned in [`.node-version`](.node-version) so Render does not pick up a newer default major version |
| Build command | `npm ci --include=dev && npm run build` (installs build tooling even if `NODE_ENV=production` is present during the build) |
| Start command | `npm run start -- -H 0.0.0.0 -p $PORT` |
| Health check path | `/` |
| Environment variable | `NEXT_PUBLIC_SITE_URL` (`sync: false`, entered in the Render dashboard) |
| Plan / region | `free` / `frankfurt` (Frankfurt, Germany; region cannot be changed after creation) |
| Branch / auto-deploy | `main` / deploy on every commit (`autoDeployTrigger: commit`) |

The Free plan is sufficient for a demo: it spins down after 15 minutes without traffic, and the next request takes about a minute to wake the service. Render Free also has monthly instance-hour, bandwidth, and build-minute limits; see Render's documentation for current terms.

### Blueprint steps

1. Push the repository to GitHub and sign in to the Render Dashboard.
2. Create a new **Blueprint** and select this repository. Name the Blueprint, link the `main` branch, and keep the Blueprint Path at `render.yaml`.
3. Review the planned resource: one Node web service on the Free plan in Frankfurt, built and started with the commands above, with auto-deploy enabled for `main`.
4. When prompted for `NEXT_PUBLIC_SITE_URL`, enter the final HTTPS origin of the service. If you do not yet know the assigned `onrender.com` hostname, you can deploy once with a placeholder, copy the actual URL, update the variable in the service's Environment settings, and trigger a manual redeploy (a rebuild, not just a restart).
5. Wait for the health check at `/` to pass, then smoke-test `/`, `/shop`, `/product/[slug]`, checkout, sign-in, `/admin/sign-in`, `/sitemap.xml`, `/robots.txt`, and `/image-credits`.
6. Because `NEXT_PUBLIC_SITE_URL` is build-time, **any change to it requires a rebuild/redeploy** so canonical, Open Graph, sitemap, and robots URLs match the live origin.

For a manual Render Web Service instead of a Blueprint, use the same Node version, build, and start commands, choose the Free plan in Frankfurt, set the health check path to `/`, enable auto-deploy for `main`, and add `NEXT_PUBLIC_SITE_URL` before the first production build.

No persistent disk, database, or secrets are needed: all demo state is per-visitor `localStorage`, so each visitor starts from seed data. Do not use this architecture to store real customer or order information.

## Project structure

```text
.
├─ docs/
│  ├─ PROGRESS.md              # Engineering and verification log
│  └─ screenshots/             # 38 desktop and mobile portfolio captures
├─ public/
│  ├─ images/                  # Processed product, category, editorial and OG images
│  └─ icon.svg
├─ .node-version               # Node.js 24.19.0 (used by Render)
├─ render.yaml                 # Render Blueprint (not yet applied)
├─ scripts/
│  ├─ prepare-images.mjs       # Image optimization pipeline
│  ├─ generate-og.mjs          # Open Graph image generator
│  └─ screenshots.mjs          # Playwright screenshot capture flows
├─ src/
│  ├─ app/                     # App Router pages, metadata routes, global styles
│  ├─ components/              # account, admin, cart, catalog, checkout, layout, motion, product, providers, seo, ui
│  ├─ data/                    # Typed seed catalog, orders, users, content, credits
│  ├─ lib/                     # Pricing, orders, catalog queries, validation, SEO, formatting, IDs
│  ├─ store/                   # Persisted Zustand demo store and provider
│  └─ types/
├─ tests/
│  ├─ unit/                    # Vitest suites (4 files, 57 tests)
│  └─ e2e/                     # Playwright suites (46 tests, including axe scans)
├─ CREDITS.md                  # Pexels photography credits
├─ LICENSE                     # MIT license for source code
└─ README.md
```

## Limitations and demo boundaries

- **Browser-only persistence:** cart, accounts, orders, reviews, and admin edits live in `localStorage`. Clearing browser storage resets the demo; there is no server sync or multi-user support.
- **Not real authentication:** credentials and password digests are local demo artifacts. There is no secure authentication, authorization boundary, or account recovery.
- **No real commerce:** there is no payment gateway, email delivery, tax remittance, shipping-carrier integration, or inventory service.
- **Local-only admin edits:** admin changes do not mutate seed files, server-rendered SEO assets, or other visitors' data.
- **Illustrative content:** brand names, products, prices, specifications, ratings, reviews, and orders are fictional. Stock photography shows similar electrical equipment, not actual VoltEdge products.
- **Accessibility scope:** axe-core checks and manual browser audits cover the documented routes, but this is not a formal accessibility certification.
- **Hosting output:** production canonical, sitemap, robots, and structured-data URLs depend on setting `NEXT_PUBLIC_SITE_URL` before building.
- **Not deployed:** no live environment, custom domain, uptime guarantee, or production monitoring is included.

## Credits and license

- **Source code:** [MIT License](LICENSE).
- **Photography:** 38 Pexels photographs are used under the [Pexels License](https://www.pexels.com/license/) and are attributed in [`CREDITS.md`](CREDITS.md) and at `/image-credits`. Pexels photography is not relicensed under MIT.
- **Fonts and icons:** Archivo Variable and Manrope via Fontsource (SIL Open Font License); Lucide icons (ISC License).
- **Brand and copy:** VoltEdge, its product names, and all demo content are fictional and created for this portfolio project.

## Author

Built by **Arshavir**.

- GitHub: [@arshavirmk](https://github.com/arshavirmk)
- Repository: [arshavirmk/voltedge-storefront](https://github.com/arshavirmk/voltedge-storefront)
