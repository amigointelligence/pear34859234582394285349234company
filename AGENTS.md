# Lumen — agent notes

An original premium electronics brand site and store, styled like a high-end consumer tech brand. **Do not use any real company's trademarks, product names, logos, or copy.** All products and imagery are original.

Continue from **PLAN.md**. Milestone 1 (the UI surface) is done. Start with the next unchecked milestone.

## Architecture
- TanStack Start + React 19, file routes in `src/routes/` (`routeTree.gen.ts` is generated).
- `src/routes/__root.tsx`: document shell, metadata, `CartProvider`, `Nav`, `Footer`.
- Routes: `/` (home), `/store`, `/products/$productId` (id is a slug like `halo-pro`), `/bag`, `/support`, `/checkout/success`, `/checkout/cancel` (redirects to `/bag`).
- `src/data/products.ts`: **the single fixtures module** for the catalog (products, colors, configs with upcharges, highlights, specs, nav categories). Replace this with Netlify Database in Milestone 2 and keep the `getProduct` and `priceFor` API.
- `src/lib/cart.tsx`: bag state in React context, persisted to `localStorage` under `lumen-bag`. This is client-only for now; per-account bags come in Milestone 3.
- `src/lib/stripe.ts`: server functions. `createCheckoutSession` takes bag lines (validated with zod) and **recomputes prices from the catalog on the server**. Never trust client prices.
- `src/lib/img.ts`: `cdn(src, width)` builds Netlify Image CDN URLs; `usd()` formats prices.
- `public/img/*.jpg`: AI-generated original product photos. Always reference them through `cdn()`.

## Conventions
- Design tokens: ink `#1d1d1f`, muted `#6e6e73`, paper `#f5f5f7`, action blue `#0071e3`, link `#0066cc`, "New" orange `#bf4800`. Inter font. Large tight-tracked semibold headings.
- Glass sticky nav (h-12) with product sub-nav (`top-12`) on product pages.
- Use browser APIs only in effects or handlers (SSR).
- `STRIPE_SECRET_KEY` stays server-side. Never expose it through `VITE_*`.
