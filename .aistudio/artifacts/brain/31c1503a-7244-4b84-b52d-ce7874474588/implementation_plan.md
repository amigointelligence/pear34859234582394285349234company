# Pear TV Authentic Site Replication & Pricing Configurator

Rebuild the **Pear TV** product marketing page (`/audio-home/pear-tv`) and pricing/options configurator (`/buy/pear-tv`) using the exact copy, headings, and authentic imagery extracted directly from the user's published Google Site (`sites.google.com/wrdsb.ca/copy-of-pear-store/audio-home/pear-tv`), strictly avoiding any generated synthetic text or filler images.

## User Review & Critical Decisions

> [!IMPORTANT]
> - **Exact Google Site Copy Extracted**: All headlines, subheadings, and body paragraphs match the source site verbatim without AI-generated text:
>   - Hero: *"Introducing Pear TV"*, *"Stunningly Simple."*, *"Pre-Order opening 11. 20. 26"*, *"$499"*
>   - Box Section: *"There's a new box in town"*, *"Introducing the Pear TV, a brand new entertainment device that is going to take your experience of using Pear products to the next level."*
>   - Remote Section: *"Get Started with Pear Remote"*, *"The Pear Remote is the incredible input model built into Pear TV. It is made with an alumnium body that has all the buttons and tools you would ever need of a remote. The trackpad allows you to scroll through content so easily and a black lining helps make the structure appear more bold."*
>   - Finishes Section: *"Two stunning finishes. One solid design."*, *"Pear TV comes in two amazing colours. A midnight black and twilight blue."*
>   - Performance Section: *"Powered by P11 for ultimate preformance"*, *"P11 supercharges Pear TV and powers all that you do. From the reimagined pearOS experience to Speaker Connect to PearPod, and casting from PearBook, whatever you want to do on Pear TV, P11 will be by your side."*
>   - OS Section: *"Reimagined pearOS experience."*, *"pearOS 11 runs incredibly well on Pear TV. We have enginnered a new version of the OS to be built for Pear TV. It comes equipt with all of the elements of the OS that you know..."*
>   - Cast Section: *"Cast from PearBook"*, *"Cast your computer and content to your Pear TV to connect and present slide shows, Video Calling, content streaming from websites, direct screen connection and more."*
>   - Speakers Section: *"Sterio Speakers with PearPod."*, *"Use PearPod as sterio sound speakers that you can put up with two PearPods at once. You can connect them to Pear TV through bluetooth and start projecting all of your TV's sound through your PearPods."*
> - **Confirmed Pre-Order Schedule**: Pre-orders open **November 20, 2026** (matching both the on-page *"Pre-Order opening 11. 20. 26"* and user confirmation).
> - **Pricing & CTAs**: Starting price is **$499** (256 GB base) and **$599** (512 GB). CTAs say **"View Pricing"** pointing to `/buy/pear-tv`, where users can explore options with checkout disabled until pre-orders open.

---

## 1. Overview & Core Concept

- **What It Delivers**: An authentic recreation of the Pear TV product experience within the modern Pear site framework. The marketing page replicates the content, visual hierarchy, and authentic media assets from the original site while matching the clean typography (`#1d1d1f` ink, `#6e6e73` muted, Inter font) and zero-pill discipline of the current applet.
- **Buy & Pricing Flow**: A dedicated configurator at `/buy/pear-tv` allowing customers to select between Midnight Black and Twilight Blue, toggle between 256GB and 512GB storage tiers, select PearCare coverage plans, and inspect real-time pricing while respecting the pre-order launch gate.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Discovery & Navigation**: Users click *Audio & Home* > *Pear TV* or see Pear TV featured in the Store.
2. **Product Page Walkthrough (`/audio-home/pear-tv`)**:
   - **Hero Banner**: "Introducing Pear TV" / "Stunningly Simple." with the iconic TV display showing the Jurassic Park dinosaur scene over the Pear TV set-top console. Includes price tag ($499), pre-order opening notice ("Pre-Order opening 11. 20. 26"), and primary blue "View Pricing" button.
   - **Hardware Feature**: "There's a new box in town" showcasing the compact Pear TV console.
   - **Pear Remote Showcase**: "Get Started with Pear Remote" highlighting the aluminum remote with circular trackpad and bold black lining.
   - **Two Finishes**: "Two stunning finishes. One solid design." displaying Midnight Black and Twilight Blue.
   - **P11 Silicon**: "Powered by P11 for ultimate preformance" with the authentic P11 processor graphic.
   - **pearOS 11 Integration**: "Reimagined pearOS experience." showcasing pearOS apps and interface.
   - **PearBook Screen Casting**: "Cast from PearBook" featuring the PearBook display and wireless streaming capabilities.
   - **PearPod Acoustics**: "Sterio Speakers with PearPod." showing the TV running the Wicked cinematic interface with two paired PearPod stereo speakers.
   - **Pre-Order Closing Banner**: Launch announcement with "View Pricing" CTA.

3. **Pricing Configurator (`/buy/pear-tv`)**:
   - **Step 1: Colour**: Interactive swatches for **Midnight Black** (`#19191b`) and **Twilight Blue** (`#243753`). Selecting a finish updates the high-resolution device preview image.
   - **Step 2: Storage**: **256GB** ($499) and **512GB** ($599).
   - **Step 3: PearCare**: PearCare Lite (2 Years - $200), PearCare Extended (5 Years - $400), PearCare Max (10 Years - $600), or No PearCare.
   - **Summary & Pre-Order Guard**: Sticky bar and summary card calculate unit price dynamically. Primary action button displays `"Pre-orders open November 20, 2026"` in an inactive state, explaining that orders open on launch day.

---

## 3. Key Product Decisions & Trade-Offs

- **Source Asset Authenticity**:
  - *Chosen Approach*: Use the authentic images downloaded directly from the user's Google Site (`pear-tv-hero.png`, `pear-remote.png`, `pear-tv-pearpod.png`, authentic P11 chip graphic `5e5e73624364.png`, and PearBook hardware `32caba4b8681.png`).
  - *Why*: The user specifically instructed: *"dont generate any new text and images, all of the content for the Pear TV page has to come from this page from my old website"*.
- **Pre-Order Enactment**:
  - *Chosen Approach*: Pre-order notice on both the marketing page and the buy page with disabled checkout action.
  - *Why*: Fulfills the requirement to let users inspect finishes and calculate configuration pricing without permitting early cart checkout before the stated November 20, 2026 launch.

---

## 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TanStack Start + React 19                       │
├───────────────────────────────────┬────────────────────────────────────┤
│   Marketing Page (/audio-home/..) │      Configurator (/buy/pear-tv)   │
│   src/content/pages.json          │      src/routes/buy.$productId.tsx │
│                                   │                                    │
│   ┌───────────────────────────┐   │   ┌────────────────────────────┐   │
│   │ Hero (Jurassic Park TV)   │   │   │ Finish (Midnight/Twilight) │   │
│   │ "There's a new box..."    │   │   │ Storage (256GB / 512GB)    │   │
│   │ Pear Remote with trackpad │   │   │ PearCare Protection Plans  │   │
│   │ Finishes & P11 silicon    │   │   │ Dynamic Price Calculation  │   │
│   │ pearOS & PearBook casting │   │   │ Pre-order Guard (Nov 20)   │   │
│   │ PearPod Stereo Speakers   │   │   └────────────────────────────┘   │
│   └───────────────────────────┘   │                                    │
└─────────────────┬─────────────────┴──────────────────┬─────────────────┘
                  │                                    │
                  ▼                                    ▼
       ┌─────────────────────┐              ┌────────────────────┐
       │   src/data/site.ts  │              │ src/data/catalog.ts│
       │   Nav & page titles │              │ pear-tv BuyProduct │
       └─────────────────────┘              └────────────────────┘
```

### Planned File Adjustments
1. **`src/content/pages.json`**:
   - Update `"audio-home/pear-tv"` sections with the authentic text verbatim from the Google Site.
   - Reference the extracted authentic images (`pear-tv-hero.png`, `pear-remote.png`, `pear-tv-pearpod.png`, `5e5e73624364.png`, and Pear finishes).
2. **`src/data/catalog.ts`**:
   - Ensure `pear-tv` entry has `preorderDate: 'November 20, 2026'` and points gallery to authentic product images.
3. **`src/routes/buy.$productId.tsx`**:
   - Ensure the pre-order messaging states November 20, 2026.
4. **Verification**:
   - Run `npm run build` to prerender all routes including `/audio-home/pear-tv` and `/buy/pear-tv` into `dist/`.
   - Run `compile_applet` and `lint_applet` together to verify zero syntax or type errors.
