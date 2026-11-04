# Lumen

The website and online store for **Lumen**, an original premium electronics brand. Its six product lines are Halo (phone), Slate (laptop), Folio (tablet), Pulse (watch), Echo (audio) and Orb (home).

## What's live
- **Home**: cinematic product heroes and a tile grid
- **Store**: search, category shelf, product shelves
- **Product pages**: highlights, specs, color and configuration picker, Add to Bag
- **Bag**: edit quantities, then check out with Stripe
- **Support**: help topics and FAQ

## Tech
TanStack Start (React 19) · Tailwind CSS v4 · Stripe Checkout · Netlify (Functions, Image CDN) · lucide-react icons

## Run locally
```bash
pnpm install
netlify dev    # or: pnpm dev
```
To enable checkout, set `STRIPE_SECRET_KEY` (server-side only) and optionally `SITE_URL`.

## Roadmap
See [PLAN.md](./PLAN.md): catalog in Netlify Database, Lumen ID accounts, order history with Stripe webhooks, comparison and trade-in tools, and a studio locator.
