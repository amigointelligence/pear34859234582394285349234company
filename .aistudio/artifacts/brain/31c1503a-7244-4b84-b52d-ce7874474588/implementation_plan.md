# Pear Universal Disk Drive — Implementation Plan

Add the **Pear Universal Disk Drive** ($79) as a new accessory across the Pear platform, including home page tile placement, dedicated Buy page configurator with color options (26' White and 84' Beige), a dedicated compatibility section linking to Orange and Banana computers, and a Newsroom press announcement.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions were confirmed during clarification:
> - **Primary Featured Image**: Front view showing the disk and CD slot (`/assets/aistudio/26_White_Front_d1d07533.png`) will be featured on the Home page tile, Newsroom post, and as the initial product image.
> - **Compatibility Presentation**: Dedicated compatibility section on the Buy page highlighting compatibility with all Pear computers, Orange computers (linking to `https://payhip.com/orongeinc/computers`), Banana computers (linking to `https://bananainc.framer.website/computer`), and noting future brand support.
> - **Pricing & Pre-order Status**: Starting at $79, pre-orders open November 20 with availability on November 30 (view pricing only, no PearCare).

---

## 1. Overview & Core Concept

- **Product Name**: Pear Universal Disk Drive
- **Tagline**: Bring classic disks and CDs into the modern era.
- **Purpose**: A plug-and-play USB-C drive for retrieving lost files, photos, audio, and documents from vintage disks, optical media, and outdated computers.
- **Cross-Brand Support**: Designed for all Pear computers, Orange computers, and Banana computers, with expanded cross-platform support planned.
- **Finishes**:
  - **26' White**: Crisp modern Pear aesthetic (`#f5f5f7`).
  - **84' Beige**: Nostalgic retro-finish celebrating the 1984 computing heritage (`#c4beaa`).

---

## 2. User Experience & Visual Design

### A. Home Page (`/`)
- Place a new tile at the very end of the product tiles grid:
  - Title: **Pear Universal Disk Drive**
  - Subtitle: **Old disks. New life. Plug in and retrieve lost data.**
  - Price: **$79**
  - Buttons: **View Pricing** (linking to `/buy/universal-disk-drive`)
  - Image: Front view in 26' White showing the CD/disk slot.

### B. Buy Page (`/buy/universal-disk-drive`)
- **Header**: "Explore Pear Universal Disk Drive" with pre-order notice: *"Pre-orders open November 20. Official release on November 30. Configure finishes below to view pricing."*
- **Gallery**: Dynamic carousel cycling through all uploaded high-resolution assets:
  - 26' White (Front, Top, Back)
  - 84' Beige (Front, Top, Back)
  - Included Connection Cords
- **Options**:
  - Color picker: **26' White** (`#f5f5f7`) vs. **84' Beige** (`#c4beaa`).
  - Selecting a color switches the active product view between white and beige.
- **Compatibility Section**:
  - Dedicated card detailing verified systems:
    - **Pear Computers**: Fully compatible across all PearBook, iPear, and desktop Pear models.
    - **Orange Computers**: External link to `https://payhip.com/orongeinc/computers` with note on full driverless plug-and-play support.
    - **Banana Computers**: External link to `https://bananainc.framer.website/computer` with note on legacy data retrieval compatibility.
    - **Future Support**: *"Support for additional computer brands and operating systems coming soon."*
- **What's in the Box**:
  - Pear Universal Disk Drive
  - USB-C to Disk Drive High-Speed Cable
  - Legacy Power & Data Adapter Cord
  - Documentation
- **PearCare**: Excluded per requirements.

### C. Newsroom (`/newsroom`)
- Add a new press release:
  - Title: **Introducing Pear Universal Disk Drive.**
  - Date: **November 15, 2026**
  - Copy: Overview of restoring memories and retrieving data from legacy CDs and disks, cross-platform compatibility with Pear, Orange, and Banana computers, two iconic finishes (26' White and 84' Beige), and pre-order details starting November 20 for $79.
  - Action: **View Pricing** linking to `/buy/universal-disk-drive`.

---

## 3. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                       Pear Store App                        │
└──────────────────────────────┬──────────────────────────────┘
                               │
       ┌───────────────────────┼───────────────────────┐
       ▼                       ▼                       ▼
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  Home Page   │       │   Newsroom   │       │   Buy Page   │
│  Tile Grid   │       │ Press Story  │       │ Configurator │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │                      │                      │
       └──────────────────────┼──────────────────────┘
                              ▼
               ┌──────────────────────────────┐
               │ Data Layer                   │
               │ - src/data/catalog.ts        │
               │ - src/data/site.ts           │
               │ - src/content/pages.json     │
               │ - scripts/build-dist.mjs     │
               └──────────────────────────────┘
```

- **`src/data/catalog.ts`**:
  - Add `universal-disk-drive` to `buyProducts` with `price: 7900` ($79), `isPreorder: true`, `preorderDate: 'November 20'`, release notice `November 30`, color options for 26' White and 84' Beige with swatches and image switching, `inBox` list, and `compatibility` data.
- **`src/routes/buy.$productId.tsx`**:
  - Render the dedicated `Compatibility` card when `product.compatibility` is present.
- **`src/data/site.ts`**:
  - Add `universal-disk-drive` to `products` list and `pageTitles`.
- **`src/content/pages.json`**:
  - Add tile in `pages['']` (Home) at the bottom.
  - Add press article in `pages['newsroom']`.
- **`scripts/build-dist.mjs`**:
  - Include `/buy/universal-disk-drive` in `productSlugs` for static prerendering.

---

## 4. Verification Plan

1. **Compilation & Type Check**:
   - Run `npm run build` to verify route building and prerendering of `/buy/universal-disk-drive`.
   - Run `compile_applet` and `lint_applet` to confirm zero TypeScript compilation or lint issues.
2. **Interactive UI Verification**:
   - Verify the Home page displays the new tile at the bottom with proper image, price, and View Pricing button.
   - Verify the Buy page displays:
     - Color switcher toggling between 26' White and 84' Beige with matching image updates.
     - Dedicated compatibility section with working external links opening Orange and Banana computer resources.
     - Disabled pre-order button indicating orders open November 20.
   - Verify the Newsroom page displays the announcement with date and View Pricing link.
