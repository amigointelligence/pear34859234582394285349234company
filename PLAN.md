# Lumen — Product Roadmap

Lumen is an original premium consumer-electronics brand: a cinematic marketing site plus a full online store.

## Milestone 1 — Brand & storefront surface ✅
- Home page with full-bleed product heroes, product tiles and services band
- Store with search, category shelf and scrolling "latest" / "why buy" shelves
- Product pages: overview, highlights, tech specs, and a color + configuration picker
- Bag with quantity editing (saved in the browser) and Stripe Checkout for the whole bag
- Support page with topics and FAQ
- Original AI-generated product photography served through the Netlify Image CDN

## Milestone 2 — Catalog in the database
Move `src/data/products.ts` into Netlify Database (products, colors, configs, specs). Keep checkout pricing server-authoritative. Add per-color product images.

## Milestone 3 — Lumen ID accounts
Netlify Identity sign-up/sign-in, an account page, and saving the bag per account across devices.

## Milestone 4 — Orders
Stripe webhook (a Netlify Function) that records paid orders, an Order Status page, and confirmation emails.

## Milestone 5 — Shopping tools
Compare-models page, accessories catalog with "works with" filters, trade-in estimator, and Lumen Care+ add-on at checkout.

## Milestone 6 — Studios & specialists
Lumen Studio store locator, and booking for one-on-one specialist sessions (Netlify Forms or database-backed).
