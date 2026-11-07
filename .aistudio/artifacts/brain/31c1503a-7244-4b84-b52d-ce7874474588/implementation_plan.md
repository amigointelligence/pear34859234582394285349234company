# Implementation Plan - Sound in Colour Subtitle & Audio & Home Explore Page

## Overview
1. **Home Page Hero Subtitle Update**: Update the top "Sound in Colour" hero on the Home page (`/`) to replace `"Join us for a special event on November 15, 2026 at 1PM ET"` with `"Introducing our new home collection of products with PearPod, Pear TV and AirBuds"`, preserving the exact visual formatting and centered single "Watch Live" button. Remove the standalone text banner directly below it.
2. **Audio & Home Explore Page Conversion**: Configure `/audio-home` in `src/routes/$.tsx` to use `ExploreLayout`, matching all other Explore pages (`/pear/explore-all-pear`, `/phone/explore-pearphone`, `/pad`). This will render:
   - A bold header & tagline for Audio & Home
   - Top preview thumbnail strip (Quick-jump tabs for Pear TV, PearPod, AirBuds, PearPod Headphones, and Accessories)
   - Vertical landscape product cards carousel
   - Product grid for the entire Audio & Home lineup including prices and buy/explore buttons
   - Accessories links

## User Review Required

> [!NOTE]
> No further questions needed. The requirements match the established Apple-style Explore layout used across Pear's other category pages.

## Proposed Changes

### Content & Data (`src/content/pages.json`, `src/data/site.ts`)
- Update `pages['']` in `src/content/pages.json`:
  - Set block 1 text of Section 1 (Sound in Colour) to `"Introducing our new home collection of products with PearPod, Pear TV and AirBuds"`.
  - Remove the standalone text block section that was directly below it.
- Update `CategoryId` in `src/data/site.ts` to include `'audio-home'`.
- Assign `category: 'audio-home'` to **Pear TV**, **PearPod**, **AirBuds**, and **PearPod Headphones**.

### Routes & Layout (`src/routes/index.tsx`, `src/routes/$.tsx`)
- In `src/routes/index.tsx`, adjust `heroes` slice from `(1, 10)` to `(1, 9)` to align with the removed standalone section.
- In `src/routes/$.tsx`, add `'audio-home'` to `explorePages` with category `'audio-home'`, title `'Audio & Home'`, tagline `'Sound in colour. Cinematic entertainment for every room.'`, and extra links for `'Accessories'` and `'Shop Audio & Home'`.

## Verification Plan

### Automated Tests & Compilation
- Run `npm run build` to verify route generation and static page prerendering for `/audio-home`, `/`, and all product routes.
- Run `compile_applet` and `lint_applet` to confirm zero TypeScript compilation or lint errors.
- Restart dev server via `restart_dev_server`.

### Manual Verification
- Check Home page (`/`) hero: verify top hero shows "Sound in Colour", subtitle reads "Introducing our new home collection of products with PearPod, Pear TV and AirBuds", and has centered "Watch Live" button.
- Check Audio & Home page (`/audio-home`): verify it renders with the standard ExploreLayout with quick-jump thumbnail tabs, landscape cards, and lineup grid.
