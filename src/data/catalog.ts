/**
 * The Pear Store catalog used by the buy flow, bag and checkout.
 *
 * Every option (colour, storage, memory, carrier, SIM, glass, pack size, tint) comes from the
 * product's original Pear Store listing on Payhip or its page on the original Pear Google Site.
 * Base prices are the ones listed there. Each storage or unified memory step above the base adds $100
 * (e.g. 256GB → 512GB → 1TB → 2TB = +$0 / +$100 / +$200 / +$300). PearPad vs PearPad Pro is $499 / $999.
 *
 * This module is shared by the browser and the server. The server always recomputes prices from it.
 */

export type GroupId = 'model' | 'colour' | 'storage' | 'memory' | 'carrier' | 'plan' | 'sim' | 'glass' | 'pack' | 'tint' | 'compatibility'

export interface Option {
  id: string
  label: string
  /** Small print under the option label */
  detail?: string
  /** Absolute price in cents (only used by model options that change the price) */
  price?: number
  /** Added to the price when chosen, in cents (storage and memory upgrades) */
  upcharge?: number
  /** Swatch colour for colour options */
  swatch?: string
  /** Image to show when this option is selected */
  image?: string
  /** Optional CSS filter applied to the preview image when this option is selected */
  imageFilter?: string
  link?: { label: string; href: string }
  /** Option-specific pre-order override (e.g. a single finish launching later) */
  isPreorder?: boolean
  releaseDate?: string
}

export interface OptionGroup {
  id: GroupId
  /** Bold first half of the step heading, e.g. "Colour." */
  title: string
  /** Grey second half of the step heading, e.g. "Pick your favourite." */
  subtitle: string
  options: Array<Option>
  /** Optional dependency: only shown and required when another group matches this value */
  showWhen?: { group: GroupId; value: string }
  /** Optional help link under the step */
  help?: { title: string; body: string }
  /** Optional footnote under the options */
  footnote?: string
}

export type CareFamily = 'PearPhone' | 'PearPad' | 'Pear'

export interface BuyProduct {
  id: string
  name: string
  kind: 'phone' | 'pad' | 'pear' | 'accessory'
  tagline: string
  /** Price in cents */
  price: number
  groups: Array<OptionGroup>
  gallery: Array<string>
  /** Page on this site with the full product story */
  learnMore?: string
  care?: CareFamily
  inBox?: Array<string>
  isNew?: boolean
  isPreorder?: boolean
  releaseDate?: string
}

const $ = (dollars: number) => Math.round(dollars * 100)

// ----- Shared option groups -----

/** Each upgrade tier above the base adds $100 */
export const UPGRADE_STEP = $(100)

const phoneStorage = (sizes: Array<string>, step: number = UPGRADE_STEP): OptionGroup => ({
  id: 'storage',
  title: 'Storage.',
  subtitle: 'How much space do you need?',
  options: sizes.map((s, i) => ({ id: s.toLowerCase(), label: s, upcharge: i * step })),
  help: {
    title: 'How much storage is right for you?',
    body: 'Storage holds your photos, videos, apps and files. If you shoot a lot of video or keep big libraries offline, choose more. Everything can also be kept in PearCloud.',
  },
})

const carrier: OptionGroup = {
  id: 'carrier',
  title: 'Carrier.',
  subtitle: 'Choose a carrier.',
  options: [
    { id: 'pear-cellular', label: 'Pear Cellular', detail: 'Lite, Plus, and Max plans. 13G+ to 14G+.' },
    { id: 'verwire', label: 'Verwire', detail: 'Partner carrier with 14G connectivity.' },
    { id: 'unlocked', label: 'Unlocked', detail: 'Connect to the carrier of your choice.' },
  ],
}

const cellularPlanGroup: OptionGroup = {
  id: 'plan',
  title: 'Plan.',
  subtitle: 'Pick your Pear Cellular plan.',
  showWhen: { group: 'carrier', value: 'pear-cellular' },
  options: [
    { id: 'lite', label: 'Lite', detail: '13G+ · $9.99/mo' },
    { id: 'plus', label: 'Plus', detail: '14G · $15.99/mo' },
    { id: 'max', label: 'Max', detail: '14G+ · $30.99/mo' },
  ],
  footnote: 'Monthly plan billed separately after activation.',
}

const pearCellularPlanGroup: OptionGroup = {
  ...cellularPlanGroup,
  showWhen: undefined,
}

const sim: OptionGroup = {
  id: 'sim',
  title: 'SIM.',
  subtitle: 'Choose eSIM or a SIM card.',
  options: [
    { id: 'esim', label: 'eSIM', detail: 'A digital SIM. No card to insert.' },
    { id: 'sim-card', label: 'SIM Card', detail: 'A physical nano-SIM tray.' },
  ],
}

const memory = (sizes: Array<string>): OptionGroup => ({
  id: 'memory',
  title: 'Unified Memory.',
  subtitle: 'Choose how much you need.',
  options: sizes.map((s, i) => ({ id: s.toLowerCase(), label: s, detail: 'Unified memory', upcharge: i * UPGRADE_STEP })),
  help: {
    title: 'How much memory is right for you?',
    body: 'More unified memory lets you keep more apps, tabs and pro projects open at once, from LogicMix sessions to 3D models.',
  },
})

const computerStorage = (sizes: Array<string>): OptionGroup => ({
  id: 'storage',
  title: 'Storage.',
  subtitle: 'Choose how much space you need.',
  options: sizes.map((s, i) => ({ id: s.toLowerCase(), label: s, detail: 'SSD storage', upcharge: i * UPGRADE_STEP })),
})

const padColours: OptionGroup = {
  id: 'colour',
  title: 'Colour.',
  subtitle: 'Pick your favourite.',
  options: [
    { id: 'grey', label: 'Grey', swatch: '#5b5d61' },
    { id: 'white', label: 'White', swatch: '#e9e9ec' },
  ],
}

/** The four Pear colours shared by iPear and PearBook */
const pearColours = (image?: string): OptionGroup => ({
  id: 'colour',
  title: 'Colour.',
  subtitle: 'Pick your favourite.',
  options: [
    { id: 'tropicana', label: 'Tropicana', swatch: '#f6904f', image },
    { id: 'lavender', label: 'Lavender', swatch: '#b9a6ea' },
    { id: 'mint', label: 'Mint', swatch: '#a9dfbf' },
    { id: 'cloud', label: 'Cloud', swatch: '#eceef1' },
  ],
})

export const buyProducts: Array<BuyProduct> = [
  {
    id: 'pearphone-11-pro',
    name: 'PearPhone 11 Pro',
    kind: 'phone',
    tagline: 'The Ultimate PearPhone.',
    price: $(999),
    learnMore: '/phone/pearphone-11-pro',
    care: 'PearPhone',
    isNew: true,
    gallery: ['/img/pear/colours/11-pro-sunset.png', '/img/pear/1b5ab6fd074f.png', '/img/pear/5318ed01912a.png', '/img/pear/138fd8dc17d5.png', '/img/pear/48acaba85659.png'],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          { id: 'sunset', label: 'Sunset', swatch: '#f0641f', image: '/img/pear/colours/11-pro-sunset.png' },
          { id: 'glacier', label: 'Glacier', swatch: '#dbe6f2', image: '/img/pear/colours/11-pro-glacier.png' },
          { id: 'goth', label: 'Goth', swatch: '#2a2a2d', image: '/img/pear/colours/11-pro-goth.png' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB', '2TB']),
      carrier,
      cellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'pearphone-11',
    name: 'PearPhone 11',
    kind: 'phone',
    tagline: 'Powerfuly Private. Endlessly Personal.',
    price: $(799),
    learnMore: '/phone/pearphone-11',
    care: 'PearPhone',
    isNew: true,
    gallery: ['/img/pear/colours/11-cloud-pink.png', '/assets/aistudio/PearPhone_11_-_Lemon_90e3bc6a.png', '/assets/aistudio/PearPhone_11_Poster_e18cf2d9.png', '/img/pear/176712ed99f3.png', '/img/pear/05dc98f98931.png', '/img/pear/70f7515b4871.png'],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          { id: 'cloud-pink', label: 'Cloud Pink', swatch: '#f3c3d6', image: '/img/pear/colours/11-cloud-pink.png' },
          { id: 'mint-green', label: 'Mint Green', swatch: '#bfe5c9', image: '/img/pear/colours/11-mint-green.png' },
          { id: 'navy', label: 'Navy', swatch: '#1e2d5c', image: '/img/pear/colours/11-navy.png' },
          { id: 'space-grey', label: 'Space Grey', swatch: '#55575c', image: '/img/pear/colours/11-space-grey.png' },
          { id: 'lemon', label: 'Lemon', swatch: '#ffd978', image: '/assets/aistudio/PearPhone_11_-_Lemon_90e3bc6a.png', isPreorder: true, releaseDate: 'January 8' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB', '2TB']),
      carrier,
      cellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'pearphone-mini',
    name: 'PearPhone Mini',
    kind: 'phone',
    tagline: 'Lots to love. Lots to save.',
    price: $(399),
    learnMore: '/phone/pearphone-mini',
    care: 'PearPhone',
    isNew: true,
    gallery: ['/img/pear/colours/mini-citrus.png', '/img/pear/ccbe0b65d90e.png', '/img/pear/dcb41a839977.png', '/img/pear/0f17891c18d7.png', '/img/pear/6c2b1b75a8b7.png'],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          { id: 'citrus', label: 'Citrus', swatch: '#e4e35f', image: '/img/pear/colours/mini-citrus.png' },
          { id: 'glinda-pink', label: 'Glinda Pink', swatch: '#f5aecd', image: '/img/pear/colours/mini-glinda-pink.png' },
          { id: 'baby-blue', label: 'Baby Blue', swatch: '#b5d5f2', image: '/img/pear/colours/mini-baby-blue.png' },
          { id: 'cobel-grey', label: 'Cobel Grey', swatch: '#7b7e85', image: '/img/pear/colours/mini-cobel-grey.png' },
        ],
      },
      phoneStorage(['256GB', '512GB']),
      carrier,
      cellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'ophone-14-pro',
    name: 'oPhone 14 Pro',
    kind: 'phone',
    tagline: 'Quad camera. Pure Orange.',
    price: $(1299),
    learnMore: '/cellular/ophone',
    isNew: true,
    gallery: [
      '/assets/aistudio/Sunset_6de798d1.png',
      '/assets/aistudio/Cream_98978d76.png',
      '/assets/aistudio/RoseGray_3468fcc2.png',
      '/assets/aistudio/Ocean_blue_2559cb48.png',
      '/assets/aistudio/Foliage_8bcbf4ed.png',
      '/assets/aistudio/Strawberry_19e41850.png',
    ],
    groups: [
      {
        id: 'model',
        title: 'Size.',
        subtitle: 'Choose Pro or Pro Max.',
        options: [
          { id: 'pro', label: 'oPhone 14 Pro', detail: '6.6-inch display', price: $(1299) },
          { id: 'pro-max', label: 'oPhone 14 Pro Max', detail: '7-inch display', price: $(1399) },
        ],
      },
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your finish.',
        options: [
          { id: 'sunset', label: 'Sunset', swatch: '#c16823', image: '/assets/aistudio/Sunset_6de798d1.png' },
          { id: 'cream', label: 'Cream', swatch: '#e5e4d6', image: '/assets/aistudio/Cream_98978d76.png' },
          { id: 'rose-gray', label: 'Rose Gray', swatch: '#8c756f', image: '/assets/aistudio/RoseGray_3468fcc2.png' },
          { id: 'ocean-blue', label: 'Ocean Blue', swatch: '#0e5e70', image: '/assets/aistudio/Ocean_blue_2559cb48.png' },
          { id: 'foliage', label: 'Foliage', swatch: '#d8bd0a', image: '/assets/aistudio/Foliage_8bcbf4ed.png' },
          { id: 'strawberry', label: 'Strawberry', swatch: '#ce1c2c', image: '/assets/aistudio/Strawberry_19e41850.png' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB', '2TB', '4TB'], $(200)),
      pearCellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'ophone-14',
    name: 'oPhone 14',
    kind: 'phone',
    tagline: 'Six bold colours. Pure Orange.',
    price: $(899),
    learnMore: '/cellular/ophone',
    isNew: true,
    gallery: [
      '/assets/aistudio/Coral_f350843f.png',
      '/assets/aistudio/Glacier_4f014522.png',
      '/assets/aistudio/Plum_94a5692c.png',
      '/assets/aistudio/Maple_3602cce7.png',
      '/assets/aistudio/Neon_3ecffd16.png',
      '/assets/aistudio/Jade_277436aa.png',
    ],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your finish.',
        options: [
          { id: 'coral', label: 'Coral', swatch: '#e5724c', image: '/assets/aistudio/Coral_f350843f.png' },
          { id: 'glacier', label: 'Glacier', swatch: '#b7c4c9', image: '/assets/aistudio/Glacier_4f014522.png' },
          { id: 'plum', label: 'Plum', swatch: '#4f052c', image: '/assets/aistudio/Plum_94a5692c.png' },
          { id: 'maple', label: 'Maple', swatch: '#8b4011', image: '/assets/aistudio/Maple_3602cce7.png' },
          { id: 'neon', label: 'Neon', swatch: '#b8e800', image: '/assets/aistudio/Neon_3ecffd16.png' },
          { id: 'jade', label: 'Jade', swatch: '#0b7e49', image: '/assets/aistudio/Jade_277436aa.png' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB'], $(200)),
      pearCellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'banana-13-pro',
    name: 'Banana 13 Pro',
    kind: 'phone',
    tagline: 'Six bold finishes. Circular quad camera.',
    price: $(999),
    learnMore: '/cellular/banana',
    isNew: true,
    gallery: ['/assets/aistudio/Banana13Pro_cfd437fb.png'],
    groups: [
      {
        id: 'model',
        title: 'Size.',
        subtitle: 'Choose your size.',
        options: [
          { id: '6.3', label: '6.3-inch display', detail: 'Banana 13 Pro', price: $(999) },
          { id: '6.9', label: '6.9-inch display', detail: 'Banana 13 Pro', price: $(1099) },
        ],
      },
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your finish.',
        options: [
          { id: 'silver', label: 'Silver', swatch: '#ececef' },
          { id: 'jet-black', label: 'Jet Black', swatch: '#1b1b1c' },
          { id: 'gold', label: 'Gold', swatch: '#e0cfa3' },
          { id: 'blue', label: 'Blue', swatch: '#6db5f5' },
          { id: 'red', label: 'Red', swatch: '#df2324' },
          { id: 'orange', label: 'Orange', swatch: '#f27f2a' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB', '2TB']),
      pearCellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'banana-13',
    name: 'Banana 13',
    kind: 'phone',
    tagline: 'Small wonder. Giant leap.',
    price: $(699),
    learnMore: '/cellular/banana',
    isNew: true,
    gallery: ['/assets/aistudio/Banana13_68f1cbf7.png'],
    groups: [
      {
        id: 'model',
        title: 'Size.',
        subtitle: 'Choose Banana 13 or Banana 13 mini.',
        options: [
          { id: '13', label: 'Banana 13', detail: '6.3-inch display', price: $(799) },
          { id: '13-mini', label: 'Banana 13 mini', detail: '5.6-inch display', price: $(699) },
        ],
      },
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your finish.',
        options: [
          { id: 'silver', label: 'Silver', swatch: '#ececef' },
          { id: 'pink', label: 'Pink', swatch: '#f38ec8' },
          { id: 'jet-black', label: 'Jet Black', swatch: '#1b1b1c' },
          { id: 'blue', label: 'Blue', swatch: '#5fa8de' },
          { id: 'yellow', label: 'Yellow', swatch: '#f6d64a' },
          { id: 'coral', label: 'Coral', swatch: '#e5724c' },
          { id: 'purple', label: 'Purple', swatch: '#8b5cf6' },
        ],
      },
      phoneStorage(['256GB', '512GB', '1TB', '2TB'], $(50)),
      pearCellularPlanGroup,
      sim,
    ],
  },
  {
    id: 'pearbook-pro',
    name: 'PearBook Pro',
    kind: 'pear',
    tagline: 'The Ultimate PearBook. Powered by N2 Pro.',
    price: $(1199),
    learnMore: '/pear/pearbook-pro',
    care: 'Pear',
    isNew: true,
    gallery: ['/img/pear/d7630c0f7ae7.png', '/img/pear/586f0013f5fb.png', '/img/pear/bb423f64a9c2.png', '/img/pear/9b2bbfa69cfe.png'],
    groups: [
      {
        id: 'model',
        title: 'Model.',
        subtitle: 'Which size is right for you?',
        options: [
          { id: '14', label: "PearBook Pro 14'", detail: 'The perfect size for anyone wanting to upgrade to PearBook Pro. Up to 44 hours of battery life.', image: '/img/pear/586f0013f5fb.png' },
          { id: '16', label: "PearBook Pro 16'", detail: 'The ultimate size for anyone who wants our biggest display. Up to 46 hours of battery life.', image: '/img/pear/bb423f64a9c2.png' },
        ],
      },
      computerStorage(['512GB', '1TB', '2TB']),
      memory(['20GB', '24GB', '28GB']),
    ],
  },
  {
    id: 'pearbook-air',
    name: 'PearBook Air',
    kind: 'pear',
    tagline: 'Thinpossibly Revolutionary.',
    price: $(1099),
    learnMore: '/pear/pearbook-air',
    care: 'Pear',
    gallery: ['/img/pear/pearbook-air.png', '/img/pear/c6f6e6a9d0dd.png', '/img/pear/393ba02f661f.png'],
    groups: [computerStorage(['256GB', '512GB', '1TB']), memory(['14GB', '18GB', '20GB'])],
  },
  {
    id: 'pearbook',
    name: 'PearBook',
    kind: 'pear',
    tagline: 'Now powered by N2.',
    price: $(999),
    learnMore: '/pear/pearbook',
    care: 'Pear',
    gallery: ['/img/pear/2638e8d8b3c8.png', '/img/pear/8738eeb43bcb.png', '/img/pear/69fa402b67e6.png'],
    groups: [pearColours('/img/pear/2638e8d8b3c8.png'), computerStorage(['256GB', '512GB', '1TB']), memory(['8GB', '12GB', '14GB'])],
  },
  {
    id: 'ipear',
    name: 'iPear',
    kind: 'pear',
    tagline: 'The revolutionary personal computer.',
    price: $(1599),
    learnMore: '/pear/ipear',
    care: 'Pear',
    gallery: ['/img/pear/943a42208714.png', '/img/pear/33e770f933e2.png', '/img/pear/c32fda27edda.png'],
    inBox: ["iPear 24'", 'Spatial Keyboard', 'OnePear Brick 2m (charger attachment cable included)'],
    groups: [pearColours('/img/pear/33e770f933e2.png'), computerStorage(['256GB', '512GB', '1TB']), memory(['14GB', '18GB', '20GB'])],
  },
  {
    id: 'pearpad',
    name: 'PearPad',
    kind: 'pad',
    tagline: 'Super. Power.',
    price: $(499),
    learnMore: '/pad/pearpad-pearpad-pro',
    care: 'PearPad',
    gallery: ['/img/pear/8e3d934502e5.png', '/img/pear/fc9104b41aa5.png'],
    groups: [
      {
        id: 'model',
        title: 'Model.',
        subtitle: 'Which PearPad is right for you?',
        options: [
          { id: 'pearpad', label: 'PearPad', detail: 'Experience the power of N1. A complete powerhouse.', price: $(499) },
          { id: 'pearpad-pro', label: 'PearPad Pro', detail: 'The very best of Pear innovation with N1 Pro.', price: $(999) },
        ],
      },
      padColours,
      phoneStorage(['256GB', '512GB']),
    ],
  },
  {
    id: 'pearpad-air',
    name: 'PearPad Air',
    kind: 'pad',
    tagline: 'Thintastic. Extatic.',
    price: $(799),
    learnMore: '/pad/pearpad-air',
    care: 'PearPad',
    isNew: true,
    gallery: ['/img/pear/93424071ff73.png', '/img/pear/05e898086a9a.png', '/img/pear/ec5eb6d61d66.png'],
    groups: [padColours, phoneStorage(['256GB', '512GB'])],
  },
  {
    id: 'pro-display',
    name: 'Pro Display',
    kind: 'accessory',
    tagline: 'A new display built for your Pear Computer.',
    price: $(1599),
    learnMore: '/pear/explore-all-pear',
    care: 'Pear',
    isNew: true,
    gallery: ['/img/pear/3fa1647c2d85.png', '/img/pear/4f20b9710118.png', '/img/pear/44c0460c1c25.png'],
    groups: [
      {
        id: 'glass',
        title: 'Glass.',
        subtitle: 'Choose the type of glass you want.',
        options: [
          { id: 'standard', label: 'Standard glass', detail: 'Brilliant, crisp and vivid.' },
          { id: 'nano-texture', label: 'Nano-Texture', detail: 'Anti-reflective. Reduces glare and makes content easier to see.', upcharge: $(200) },
        ],
      },
    ],
  },
  {
    id: 'peartag',
    name: 'PearTag',
    kind: 'accessory',
    tagline: "What's lost is now sound.",
    price: $(29),
    learnMore: '/accessories/peartag',
    care: 'Pear',
    gallery: ['/img/pear/ab36f1c0eacb.png', '/img/pear/8ccb6b1d1f56.png', '/img/pear/fa167721e460.png'],
    inBox: ['PearTag (1st Gen)', 'Manual', '2 Extra Batteries'],
    groups: [
      {
        id: 'pack',
        title: 'Pack size.',
        subtitle: 'How many do you need?',
        options: [
          { id: '1', label: '1 Pack' },
          { id: '4', label: '4 Pack', upcharge: $(30) },
        ],
      },
    ],
  },
  {
    id: 'pearphone-11-pro-clear-case',
    name: 'PearPhone 11 Pro Clear Case',
    kind: 'accessory',
    tagline: 'MagStyle. Magnetic Attraction.',
    price: $(29),
    learnMore: '/phone/explore-pearphone',
    care: 'Pear',
    gallery: ['/img/pear/07fd9cc990d4.png'],
    groups: [
      {
        id: 'tint',
        title: 'Tint.',
        subtitle: 'Choose your finish.',
        options: [
          { id: 'tint', label: 'Tint' },
          { id: 'non-tinted', label: 'Non-Tinted' },
        ],
      },
    ],
  },
  {
    id: 'pearphone-11-clear-case',
    name: 'PearPhone 11 Clear Case',
    kind: 'accessory',
    tagline: 'MagStyle. Magnetic Attraction.',
    price: $(29),
    learnMore: '/phone/explore-pearphone',
    care: 'Pear',
    gallery: ['/img/pear/8911a393486b.png'],
    groups: [
      {
        id: 'tint',
        title: 'Tint.',
        subtitle: 'Choose your finish.',
        options: [
          { id: 'non-tint', label: 'Non-Tint' },
          { id: 'tinted', label: 'Tinted' },
        ],
      },
    ],
  },
  {
    id: 'spatial-keyboard',
    name: 'Spatial Keyboard',
    kind: 'accessory',
    tagline: 'Made for iPear and Spatial Touch.',
    price: $(199),
    learnMore: '/pear/ipear',
    care: 'Pear',
    gallery: ['/img/pear/72f1322d5b10.png'],
    groups: [],
  },
  {
    id: 'pearpod-headphones',
    name: 'PearPod Headphones',
    kind: 'accessory',
    tagline: 'Wired sound for every Pear.',
    price: $(39),
    learnMore: '/pear/ipear',
    care: 'Pear',
    gallery: ['/img/pear/e1fe2fc6259a.png'],
    groups: [],
  },
  {
    id: 'magsnap-charger',
    name: 'MagSnap Charger',
    kind: 'accessory',
    tagline: 'Snap on. Power up.',
    price: $(39),
    learnMore: '/pear/ipear',
    care: 'Pear',
    gallery: ['/img/pear/d69c87effc48.png'],
    groups: [],
  },
  {
    id: 'pear-tv',
    name: 'Pear TV',
    kind: 'accessory',
    tagline: 'Stunningly Simple.',
    price: $(499),
    learnMore: '/audio-home/pear-tv',
    care: 'Pear',
    isNew: true,
    gallery: [
      '/assets/aistudio/Pear_TV___5__eb613aa3.png',
      '/assets/aistudio/Pear_TV___6__a7cd8378.png',
      '/img/pear/pear-remote.png',
      '/img/pear/pear-tv-pearpod.png',
    ],
    inBox: [
      'Pear TV',
      'Pear Remote',
      'Power cord',
      'Documentation',
    ],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          {
            id: 'midnight-black',
            label: 'Midnight Black',
            swatch: '#19191b',
            image: '/assets/aistudio/Pear_TV___5__eb613aa3.png',
          },
          {
            id: 'twilight-blue',
            label: 'Twilight Blue',
            swatch: '#243753',
            image: '/assets/aistudio/Pear_TV___6__a7cd8378.png',
          },
        ],
      },
      {
        id: 'storage',
        title: 'Storage.',
        subtitle: 'How much space do you need?',
        options: [
          { id: '256gb', label: '256GB', detail: 'High-speed NVMe flash storage', upcharge: 0 },
          { id: '512gb', label: '512GB', detail: 'High-speed NVMe flash storage', upcharge: $(100) },
        ],
        help: {
          title: 'How much storage is right for your Pear TV?',
          body: '256GB offers plenty of room for all your favourite streaming apps, 4K HDR downloads, and family games. If you enjoy downloading extensive Pear Arcade game libraries, 4K screen savers, and offline movie collections, 512GB gives you expansive room to spare.',
        },
      },
    ],
  },
  {
    id: 'pearpod',
    name: 'PearPod',
    kind: 'accessory',
    tagline: 'Sound in living colour.',
    price: $(499),
    learnMore: '/audio-home/pearpod',
    care: 'Pear',
    isNew: true,
    gallery: [
      '/assets/aistudio/Cloud_10b22572.png',
      '/assets/aistudio/Midnight_003d7609.png',
      '/assets/aistudio/Mist_eb3cb803.png',
      '/assets/aistudio/Forest_53849a2a.png',
      '/assets/aistudio/Bubble_Gum_318af64d.png',
    ],
    inBox: [
      'PearPod',
      'Power adapter',
      'Braided power cable',
      'Documentation',
    ],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          {
            id: 'cloud',
            label: 'Cloud',
            swatch: '#c9c9c9',
            image: '/assets/aistudio/Cloud_10b22572.png',
          },
          {
            id: 'midnight',
            label: 'Midnight',
            swatch: '#232323',
            image: '/assets/aistudio/Midnight_003d7609.png',
          },
          {
            id: 'mist',
            label: 'Mist',
            swatch: '#839eb7',
            image: '/assets/aistudio/Mist_eb3cb803.png',
          },
          {
            id: 'forest',
            label: 'Forest',
            swatch: '#2b5438',
            image: '/assets/aistudio/Forest_53849a2a.png',
          },
          {
            id: 'bubble-gum',
            label: 'Bubble Gum',
            swatch: '#c08685',
            image: '/assets/aistudio/Bubble_Gum_318af64d.png',
          },
        ],
      },
    ],
  },
  {
    id: 'airbuds',
    name: 'AirBuds',
    kind: 'accessory',
    tagline: 'The best thing you’ve never heard.',
    price: $(399),
    learnMore: '/audio-home/airbuds',
    care: 'Pear',
    isNew: true,
    gallery: [
      '/assets/aistudio/Case_-_Group_f05c5bc7.png',
      '/assets/aistudio/Case_3d4b2c79.png',
      '/assets/aistudio/Case_-_Ice_8f857644.png',
      '/assets/aistudio/Case_-_Sage_c9381fae.png',
      '/assets/aistudio/Case_-_Rose_63590ae0.png',
    ],
    inBox: [
      'AirBuds',
      'Wireless Charging Case',
      'Braided USB-C Charge Cable',
      'Silicone Ear Tips (four sizes)',
      'Documentation',
    ],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite.',
        options: [
          {
            id: 'rock-grey',
            label: 'Rock Grey',
            swatch: '#7a7d81',
            image: '/assets/aistudio/Case_3d4b2c79.png',
          },
          {
            id: 'ice',
            label: 'Ice',
            swatch: '#d8ecf8',
            image: '/assets/aistudio/Case_-_Ice_8f857644.png',
          },
          {
            id: 'sage',
            label: 'Sage',
            swatch: '#d4e4d1',
            image: '/assets/aistudio/Case_-_Sage_c9381fae.png',
          },
          {
            id: 'rose',
            label: 'Rose',
            swatch: '#f7dbd7',
            image: '/assets/aistudio/Case_-_Rose_63590ae0.png',
          },
        ],
      },
    ],
  },
  {
    id: 'universal-disk-drive',
    name: 'Pear Universal Disk Drive',
    kind: 'accessory',
    tagline: 'Retrieve lost data and old files from disks and CDs.',
    price: $(79),
    care: 'Pear',
    isNew: true,
    gallery: [
      '/assets/aistudio/26_White_Front_d1d07533.png',
      '/assets/aistudio/84_Beige_Front_f5ce1497.png',
      '/assets/aistudio/26_White_Top_e75c8deb.png',
      '/assets/aistudio/84_Beige_Top_a7e2b23e.png',
      '/assets/aistudio/26_White_Back_cbe8c621.png',
      '/assets/aistudio/84_Beige_Back_d35af3d9.png',
      '/assets/aistudio/Cords_063b9c0e.png',
    ],
    inBox: [
      'Pear Universal Disk Drive',
      'USB-C High-Speed Data Cable',
      'Legacy Power & Connector Cord',
      'Documentation',
    ],
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick your favourite finish.',
        options: [
          {
            id: '26-white',
            label: "26' White",
            swatch: '#f5f5f7',
            image: '/assets/aistudio/26_White_Front_d1d07533.png',
          },
          {
            id: '84-beige',
            label: "84' Beige",
            swatch: '#c4beaa',
            image: '/assets/aistudio/84_Beige_Front_f5ce1497.png',
          },
        ],
      },
      {
        id: 'compatibility',
        title: 'Compatibility.',
        subtitle: 'Which computer are you buying this for?',
        footnote: 'Support for more computers and brands coming later.',
        options: [
          {
            id: 'pear',
            label: 'Pear Computers',
            detail: 'Full plug-and-play support across all PearBook, iPear, and Pear desktop models.',
          },
          {
            id: 'orange',
            label: 'Orange Computers',
            detail: 'Plug-and-play data retrieval for all Orange computers.',
            link: {
              label: 'Learn more about Orange computers',
              href: 'https://payhip.com/orongeinc/computers',
            },
          },
          {
            id: 'banana',
            label: 'Banana Computers',
            detail: 'Plug-and-play data retrieval for Banana computer systems.',
            link: {
              label: 'Learn more about Banana computers',
              href: 'https://bananainc.framer.website/computer',
            },
          },
        ],
        help: {
          title: 'How does universal compatibility work?',
          body: 'The Pear Universal Disk Drive connects via high-speed USB-C and the included legacy data adapter cables to retrieve data from older disks and CDs across supported computer systems.',
        },
      },
    ],
  },
]

/** Buy-page aliases: /buy/pearpad-pro opens PearPad with the Pro model selected. */
export const buyAliases: Record<string, { id: string; preset: Partial<Record<GroupId, string>> }> = {
  'pearpad-pro': { id: 'pearpad', preset: { model: 'pearpad-pro' } },
}

/** Original Payhip listing → in-site buy page. Every "Buy" button on the site goes through this. */
export const payhipToBuy: Record<string, string> = {
  DCG53: '/buy/pearphone-11-pro',
  sYgxc: '/buy/pearphone-11',
  RKitn: '/buy/pearphone-mini',
  wUCgE: '/buy/pearbook-pro',
  MtbCu: '/buy/pearbook-air',
  '8wMrP': '/buy/pearbook',
  FcKzA: '/buy/ipear',
  rONAh: '/buy/pearpad',
  ymXaf: '/buy/pearpad-air',
  DGrdg: '/buy/pro-display',
  OltXd: '/buy/peartag',
  cxmVz: '/buy/pearphone-11-pro-clear-case',
  QwlqE: '/buy/pearphone-11-clear-case',
  '28GXl': '/pearcare',
}

/** Rewrite Payhip store/product URLs to the in-site store and buy flow. */
export function resolveBuyHref(href: string): string {
  const m = href.match(/^https?:\/\/(?:www\.)?payhip\.com\/(b\/([\w]+)|[\w]+\/?$)/i)
  if (!m) return href
  if (m[2]) return payhipToBuy[m[2]] ?? '/store'
  return '/store'
}

// ----- PearCare -----

/** Each PearCare tier is $200 more than the one below it. */
export const pearCarePlans = [
  { id: 'lite', label: 'PearCare Lite', term: '2 Years', years: 2, price: $(200), detail: 'Two years of coverage and priority support.' },
  { id: 'extended', label: 'PearCare Extended', term: '5 Years', years: 5, price: $(400), detail: 'Five years of coverage and priority support.' },
  { id: 'max', label: 'PearCare Max', term: '10 Years', years: 10, price: $(600), detail: 'Ten years of coverage and priority support.' },
] as const

export type PearCareId = (typeof pearCarePlans)[number]['id']

export function pearCarePrice(id?: PearCareId | 'none'): number {
  return pearCarePlans.find((p) => p.id === id)?.price ?? 0
}

// ----- Delivery -----

export const shippingCountries = [
  { id: 'US', label: 'United States', region: 'State', postal: 'ZIP code' },
  { id: 'CA', label: 'Canada', region: 'Province', postal: 'Postal code' },
  { id: 'GB', label: 'United Kingdom', region: 'County', postal: 'Postcode' },
] as const

export type CountryId = (typeof shippingCountries)[number]['id']

export const deliveryMethods = [
  { id: 'standard', label: 'Standard Delivery', detail: 'Delivers in 3–5 business days', price: 0, days: 5 },
  { id: 'express', label: 'Express Delivery', detail: 'Delivers in 1–2 business days', price: $(19), days: 2 },
] as const

export type DeliveryId = (typeof deliveryMethods)[number]['id']

// ----- Helpers -----

export type Selection = Partial<Record<GroupId, string>>

export function getBuyProduct(id: string): BuyProduct | undefined {
  return buyProducts.find((p) => p.id === id)
}

/** Unit price in cents for a product and its chosen options (ignores PearCare). */
export function priceFor(product: BuyProduct, selection: Selection): number {
  let price = product.price
  let extra = 0
  for (const g of product.groups) {
    const o = g.options.find((x) => x.id === selection[g.id])
    if (o?.price != null) price = o.price
    if (o?.upcharge) extra += o.upcharge
  }
  return price + extra
}

/** Price shown on an option card: the total if this option were chosen with everything else kept. */
export function priceWith(product: BuyProduct, selection: Selection, group: OptionGroup, optionId: string): number {
  return priceFor(product, { ...selection, [group.id]: optionId })
}

/** Groups that are currently active given the user's selections. */
export function activeGroups(product: BuyProduct, selection: Selection): Array<OptionGroup> {
  return product.groups.filter((g) => !g.showWhen || selection[g.showWhen.group] === g.showWhen.value)
}

/** True when every active option group has a valid choice. */
export function isComplete(product: BuyProduct, selection: Selection): boolean {
  return activeGroups(product, selection).every((g) => g.options.some((o) => o.id === selection[g.id]))
}

/** Display name: model options replace the product name for multi-size phones and PearPad. */
export function displayName(product: BuyProduct, selection: Selection): string {
  const model = product.groups.find((g) => g.id === 'model')?.options.find((o) => o.id === selection.model)
  if (model && (product.id === 'pearpad' || product.id === 'ophone-14-pro' || product.id === 'banana-13')) {
    return model.label
  }
  return product.name
}

/** Human-readable option labels in step order, e.g. ["Sunset", "512GB storage", "Pear Cellular", "Plus (14G · $15.99/mo)", "eSIM"]. */
export function optionSummary(product: BuyProduct, selection: Selection): Array<string> {
  const out: Array<string> = []
  for (const g of activeGroups(product, selection)) {
    const o = g.options.find((x) => x.id === selection[g.id])
    if (!o) continue
    if (g.id === 'model' && (product.id === 'pearpad' || product.id === 'ophone-14-pro' || product.id === 'banana-13')) continue
    if (g.id === 'memory') out.push(`${o.label} unified memory`)
    else if (g.id === 'storage') out.push(`${o.label} storage`)
    else if (g.id === 'plan') out.push(`${o.label} Plan${o.detail ? ` (${o.detail})` : ''}`)
    else if (g.id === 'compatibility') out.push(`For ${o.label}`)
    else out.push(o.label)
  }
  return out
}

/** Main image for the current selection. */
export function imageFor(product: BuyProduct, selection: Selection): string {
  for (const g of activeGroups(product, selection)) {
    const o = g.options.find((x) => x.id === selection[g.id])
    if (o?.image) return o.image
  }
  return product.gallery[0]
}

/** Optional CSS filter matching the selected colour preview. */
export function imageFilterFor(product: BuyProduct, selection: Selection): string | undefined {
  for (const g of activeGroups(product, selection)) {
    const o = g.options.find((x) => x.id === selection[g.id])
    if (o?.imageFilter) return o.imageFilter
  }
  return undefined
}

export function usd(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

/** Lowest price, used for "From $X" labels */
export function fromPrice(product: BuyProduct): number {
  const model = product.groups.find((g) => g.id === 'model')
  const prices = model?.options.map((o) => o.price ?? product.price) ?? [product.price]
  return Math.min(...prices)
}

/** Whether the current product + option selection requires a pre-order, and when it becomes available. */
export function preorderInfo(product: BuyProduct, selection: Selection): { isPreorder: boolean; releaseDate?: string } {
  for (const g of activeGroups(product, selection)) {
    const o = g.options.find((x) => x.id === selection[g.id])
    if (o?.isPreorder) {
      return { isPreorder: true, releaseDate: o.releaseDate ?? product.releaseDate }
    }
  }
  if (product.isPreorder) {
    return { isPreorder: true, releaseDate: product.releaseDate }
  }
  return { isPreorder: false }
}
