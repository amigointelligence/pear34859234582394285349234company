/**
 * Pear product tiles and site navigation, mirroring the original Pear Google Site.
 * Every "Buy" button opens the in-site buy flow (/buy/<product>); options and prices live in ./catalog.ts.
 */

export const CONTACT_EMAIL = 'pearllcoffical@gmail.com'

export type CategoryId = 'pear' | 'phone' | 'pad' | 'accessories' | 'audio-home' | 'cellular'

export interface Product {
  id: string
  name: string
  category: CategoryId
  tagline: string
  /** Display price, e.g. "From $999". Omitted when the original site lists none. */
  price?: string
  /** Page on this site with the full product story. */
  href?: string
  /** In-site buy page. Omitted for products no longer sold. */
  buy?: string
  buyLabel?: string
  availability?: string
  image: string
  isNew?: boolean
}

export const products: Array<Product> = [
  {
    id: 'pearphone-11-pro',
    name: 'PearPhone 11 Pro',
    category: 'phone',
    tagline: 'The Ultimate PearPhone.',
    price: 'From $999',
    href: '/phone/pearphone-11-pro',
    buy: '/buy/pearphone-11-pro',
    image: '/img/pear/5318ed01912a.png',
    isNew: true,
  },
  {
    id: 'pearphone-11',
    name: 'PearPhone 11',
    category: 'phone',
    tagline: 'Powerfuly Private. Endlessly Personal.',
    price: 'From $799',
    href: '/phone/pearphone-11',
    buy: '/buy/pearphone-11',
    image: '/img/pear/176712ed99f3.png',
    isNew: true,
  },
  {
    id: 'pearphone-mini',
    name: 'PearPhone Mini',
    category: 'phone',
    tagline: 'Lots to love. Lots to save.',
    price: 'From $399',
    href: '/phone/pearphone-mini',
    buy: '/buy/pearphone-mini',
    image: '/img/pear/ccbe0b65d90e.png',
    isNew: true,
  },
  {
    id: 'pearphone-x',
    name: 'PearPhone X',
    category: 'phone',
    tagline: 'No longer available for purchase.',
    href: '/phone/pearphone-x',
    image: '/img/pear/bcdc93bd043c.png',
  },
  {
    id: 'pearbook-pro',
    name: 'PearBook Pro',
    category: 'pear',
    tagline: 'The Ultimate PearBook. Powered by N2 Pro.',
    price: 'From $1199',
    href: '/pear/pearbook-pro',
    buy: '/buy/pearbook-pro',
    image: '/img/pear/d7630c0f7ae7.png',
    isNew: true,
  },
  {
    id: 'pearbook-air',
    name: 'PearBook Air',
    category: 'pear',
    tagline: 'Thinpossibly Revolutionary.',
    price: 'From $1099',
    href: '/pear/pearbook-air',
    buy: '/buy/pearbook-air',
    image: '/img/pear/pearbook-air.png',
  },
  {
    id: 'pearbook',
    name: 'PearBook',
    category: 'pear',
    tagline: 'Now powered by N2.',
    price: 'From $999',
    href: '/pear/pearbook',
    buy: '/buy/pearbook',
    image: '/img/pear/2638e8d8b3c8.png',
  },
  {
    id: 'ipear',
    name: 'iPear',
    category: 'pear',
    tagline: 'The revolutionary personal computer.',
    price: '$1599',
    href: '/pear/ipear',
    buy: '/buy/ipear',
    image: '/img/pear/33e770f933e2.png',
  },
  {
    id: 'pearpad-pro',
    name: 'PearPad Pro',
    category: 'pad',
    tagline: 'The very best of Pear innovation with N1 Pro.',
    price: '$999',
    href: '/pad/pearpad-pearpad-pro',
    buy: '/buy/pearpad-pro',
    image: '/img/pear/8e3d934502e5.png',
  },
  {
    id: 'pearpad-air',
    name: 'PearPad Air',
    category: 'pad',
    tagline: 'Thintastic. Extatic.',
    price: '$799',
    href: '/pad/pearpad-air',
    buy: '/buy/pearpad-air',
    image: '/img/pear/93424071ff73.png',
    isNew: true,
  },
  {
    id: 'pearpad',
    name: 'PearPad',
    category: 'pad',
    tagline: 'Super. Power.',
    price: '$499',
    href: '/pad/pearpad-pearpad-pro',
    buy: '/buy/pearpad',
    image: '/img/pear/fc9104b41aa5.png',
  },
  {
    id: 'pro-display',
    name: 'Pro Display',
    category: 'accessories',
    tagline: 'A new display built for your Pear Computer.',
    price: '$1599',
    buy: '/buy/pro-display',
    image: '/img/pear/3fa1647c2d85.png',
    isNew: true,
  },
  {
    id: 'peartag',
    name: 'PearTag',
    category: 'accessories',
    tagline: "What's lost is now sound.",
    price: '$29',
    href: '/accessories/peartag',
    buy: '/buy/peartag',
    buyLabel: 'Buy a pack',
    image: '/img/pear/ab36f1c0eacb.png',
  },
  {
    id: 'pearphone-11-pro-clear-case',
    name: 'PearPhone 11 Pro Clear Case',
    category: 'accessories',
    tagline: 'MagStyle. Magnetic Attraction.',
    price: '$29',
    buy: '/buy/pearphone-11-pro-clear-case',
    image: '/img/pear/07fd9cc990d4.png',
  },
  {
    id: 'pearphone-11-clear-case',
    name: 'PearPhone 11 Clear Case',
    category: 'accessories',
    tagline: 'MagStyle. Magnetic Attraction.',
    price: '$29',
    buy: '/buy/pearphone-11-clear-case',
    image: '/img/pear/8911a393486b.png',
  },
  {
    id: 'spatial-keyboard',
    name: 'Spatial Keyboard',
    category: 'accessories',
    tagline: 'Made for iPear and Spatial Touch.',
    price: '$199',
    buy: '/buy/spatial-keyboard',
    image: '/img/pear/72f1322d5b10.png',
  },
  {
    id: 'magsnap-charger',
    name: 'MagSnap Charger',
    category: 'accessories',
    tagline: 'Snap on. Power up.',
    price: '$39',
    buy: '/buy/magsnap-charger',
    image: '/img/pear/d69c87effc48.png',
  },
  {
    id: 'pear-tv',
    name: 'Pear TV',
    category: 'audio-home',
    tagline: 'Stunningly Simple.',
    price: '$499',
    href: '/audio-home/pear-tv',
    buy: '/buy/pear-tv',
    image: '/img/pear/pear-tv-hero.png',
    isNew: true,
  },
  {
    id: 'pearpod',
    name: 'PearPod',
    category: 'audio-home',
    tagline: 'Sound in living colour.',
    price: '$499',
    href: '/audio-home/pearpod',
    buy: '/buy/pearpod',
    image: '/assets/aistudio/Cloud_10b22572.png',
    isNew: true,
  },
  {
    id: 'airbuds',
    name: 'AirBuds',
    category: 'audio-home',
    tagline: 'The best thing you’ve never heard.',
    price: '$399',
    href: '/audio-home/airbuds',
    buy: '/buy/airbuds',
    image: '/assets/aistudio/Case_-_Group_f05c5bc7.png',
    isNew: true,
  },
  {
    id: 'pearpod-headphones',
    name: 'PearPod Headphones',
    category: 'audio-home',
    tagline: 'Wired sound for every Pear.',
    price: '$39',
    buy: '/buy/pearpod-headphones',
    image: '/img/pear/e1fe2fc6259a.png',
  },
  {
    id: 'universal-disk-drive',
    name: 'Pear Universal Disk Drive',
    category: 'accessories',
    tagline: 'Old disks. New life. Plug in and retrieve lost data.',
    price: '$79',
    buy: '/buy/universal-disk-drive',
    image: '/assets/aistudio/26_White_Front_d1d07533.png',
    isNew: true,
  },
  {
    id: 'ophone-14-pro',
    name: 'oPhone 14 Pro',
    category: 'cellular',
    tagline: 'Quad camera. Pro and Pro Max.',
    price: 'From $1,299',
    buy: '/buy/ophone-14-pro',
    image: '/assets/aistudio/Sunset_6de798d1.png',
    isNew: true,
  },
  {
    id: 'ophone-14',
    name: 'oPhone 14',
    category: 'cellular',
    tagline: 'Six bold colours. Pure Orange.',
    price: 'From $899',
    buy: '/buy/ophone-14',
    image: '/assets/aistudio/Coral_f350843f.png',
    isNew: true,
  },
  {
    id: 'banana-13-pro',
    name: 'Banana 13 Pro',
    category: 'cellular',
    tagline: 'Six bold finishes. 6.3-inch and 6.9-inch.',
    price: 'From $999',
    buy: '/buy/banana-13-pro',
    image: '/assets/aistudio/Banana13Pro_cfd437fb.png',
    isNew: true,
  },
  {
    id: 'banana-13',
    name: 'Banana 13',
    category: 'cellular',
    tagline: 'Small wonder. Giant leap.',
    price: 'From $699',
    buy: '/buy/banana-13',
    image: '/assets/aistudio/Banana13_68f1cbf7.png',
    isNew: true,
  },
]

export interface NavLink {
  label: string
  href: string
}

export interface NavGroup {
  title: string
  links: Array<NavLink>
  /** Large, bold links (Apple-style first column) */
  primary?: boolean
}

export interface NavItem {
  id: string
  label: string
  href: string
  groups?: Array<NavGroup>
}

/** Top navigation with Apple-style dropdown panels, mirroring the original site's menus. */
export const nav: Array<NavItem> = [
  {
    id: 'store',
    label: 'Store',
    href: '/store',
    groups: [
      {
        title: 'Shop',
        primary: true,
        links: [
          { label: 'Shop the Latest', href: '/store' },
          { label: 'Pear', href: '/store#pear' },
          { label: 'PearPhone', href: '/store#phone' },
          { label: 'PearPad', href: '/store#pad' },
          { label: 'Accessories', href: '/store#accessories' },
        ],
      },
      {
        title: 'Quick Links',
        links: [
          { label: 'Bag', href: '/bag' },
          { label: 'Order Status', href: '/orders' },
          { label: 'Pear Account', href: '/account' },
          { label: 'Identify your PearPhone', href: '/phone/identify-your-pearphone' },
          { label: 'Setup your Pear', href: '/pear/setup-your-pear' },
          { label: 'Contact', href: `mailto:${CONTACT_EMAIL}` },
        ],
      },
      {
        title: 'From Pear',
        links: [
          { label: 'Newsroom', href: '/newsroom' },
          { label: 'Events', href: '/events' },
        ],
      },
    ],
  },
  {
    id: 'pear',
    label: 'Pear',
    href: '/pear/explore-all-pear',
    groups: [
      {
        title: 'Explore Pear',
        primary: true,
        links: [
          { label: 'Explore all Pear', href: '/pear/explore-all-pear' },
          { label: 'PearBook Pro', href: '/pear/pearbook-pro' },
          { label: 'PearBook Air', href: '/pear/pearbook-air' },
          { label: 'PearBook', href: '/pear/pearbook' },
          { label: 'iPear', href: '/pear/ipear' },
        ],
      },
      {
        title: 'Shop Pear',
        links: [
          { label: 'Shop Pear', href: '/store#pear' },
          { label: 'Buy PearBook Pro', href: '/buy/pearbook-pro' },
          { label: 'Buy PearBook Air', href: '/buy/pearbook-air' },
          { label: 'Buy PearBook', href: '/buy/pearbook' },
          { label: 'Buy iPear', href: '/buy/ipear' },
          { label: 'Buy Pro Display', href: '/buy/pro-display' },
        ],
      },
      {
        title: 'More from Pear',
        links: [
          { label: 'Setup your Pear', href: '/pear/setup-your-pear' },
          { label: 'pearOS', href: '/pearos' },
          { label: 'Prosessing Architecture', href: '/prosessing-architecture' },
        ],
      },
    ],
  },
  {
    id: 'pad',
    label: 'PearPad',
    href: '/pad',
    groups: [
      {
        title: 'Explore PearPad',
        primary: true,
        links: [
          { label: 'Explore all PearPad', href: '/pad' },
          { label: 'PearPad & PearPad Pro', href: '/pad/pearpad-pearpad-pro' },
          { label: 'PearPad Air', href: '/pad/pearpad-air' },
        ],
      },
      {
        title: 'Shop PearPad',
        links: [
          { label: 'Shop PearPad', href: '/store#pad' },
          { label: 'Buy PearPad Air', href: '/buy/pearpad-air' },
          { label: 'Buy PearPad', href: '/buy/pearpad' },
          { label: 'Buy PearPad Pro', href: '/buy/pearpad-pro' },
        ],
      },
      {
        title: 'More from PearPad',
        links: [
          { label: 'pearOS', href: '/pearos' },
          { label: 'ChatNeo', href: '/pearos/chatneo' },
        ],
      },
    ],
  },
  {
    id: 'phone',
    label: 'PearPhone',
    href: '/phone/explore-pearphone',
    groups: [
      {
        title: 'Explore PearPhone',
        primary: true,
        links: [
          { label: 'Explore all PearPhone', href: '/phone/explore-pearphone' },
          { label: 'PearPhone 11 Pro', href: '/phone/pearphone-11-pro' },
          { label: 'PearPhone 11', href: '/phone/pearphone-11' },
          { label: 'PearPhone Mini', href: '/phone/pearphone-mini' },
          { label: 'PearPhone X', href: '/phone/pearphone-x' },
        ],
      },
      {
        title: 'Shop PearPhone',
        links: [
          { label: 'Shop PearPhone', href: '/store#phone' },
          { label: 'Buy PearPhone 11 Pro', href: '/buy/pearphone-11-pro' },
          { label: 'Buy PearPhone 11', href: '/buy/pearphone-11' },
          { label: 'Buy PearPhone Mini', href: '/buy/pearphone-mini' },
        ],
      },
      {
        title: 'More from PearPhone',
        links: [
          { label: 'Identify your PearPhone', href: '/phone/identify-your-pearphone' },
          { label: 'Why PearPhone?', href: '/phone/why-pearphone' },
          { label: 'ChatNeo', href: '/pearos/chatneo' },
        ],
      },
    ],
  },
  {
    id: 'audio-home',
    label: 'Audio & Home',
    href: '/audio-home',
    groups: [
      {
        title: 'Explore Audio & Home',
        primary: true,
        links: [
          { label: 'Explore Audio & Home', href: '/audio-home' },
          { label: 'Pear TV', href: '/audio-home/pear-tv' },
          { label: 'PearPod', href: '/audio-home/pearpod' },
          { label: 'AirBuds', href: '/audio-home/airbuds' },
        ],
      },
      {
        title: 'Shop Audio & Home',
        links: [
          { label: 'Buy Pear TV', href: '/buy/pear-tv' },
          { label: 'Buy PearPod', href: '/buy/pearpod' },
          { label: 'Buy AirBuds', href: '/buy/airbuds' },
          { label: 'PearPod Headphones', href: '/buy/pearpod-headphones' },
        ],
      },
      {
        title: 'Entertainment & Services',
        links: [
          { label: 'PearTV+', href: '/subscribe/peartv' },
          { label: 'Pear Music', href: '/subscribe/pear-music' },
          { label: 'Pear One', href: '/subscribe/pear-one' },
          { label: 'All Subscriptions', href: '/subscribe' },
        ],
      },
    ],
  },
  {
    id: 'pearos',
    label: 'pearOS',
    href: '/pearos',
    groups: [
      {
        title: 'Explore pearOS',
        primary: true,
        links: [
          { label: 'pearOS 11', href: '/pearos' },
          { label: 'ChatNeo', href: '/pearos/chatneo' },
          { label: 'Services', href: '/pearos/services' },
          { label: 'Subscriptions', href: '/subscribe' },
        ],
      },
      {
        title: 'Works on',
        links: [
          { label: 'PearPhone', href: '/phone/explore-pearphone' },
          { label: 'PearPad', href: '/pad' },
          { label: 'Pear', href: '/pear/explore-all-pear' },
        ],
      },
    ],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    href: '/accessories',
    groups: [
      {
        title: 'Explore Accessories',
        primary: true,
        links: [
          { label: 'All Accessories', href: '/accessories' },
          { label: 'PearTag', href: '/accessories/peartag' },
          { label: 'Pro Display', href: '/buy/pro-display' },
        ],
      },
      {
        title: 'Shop Accessories',
        links: [
          { label: 'Shop all Accessories', href: '/store#accessories' },
          { label: 'Buy PearTag', href: '/buy/peartag' },
          { label: 'Buy Pro Display', href: '/buy/pro-display' },
          { label: 'PearPhone 11 Pro Clear Case', href: '/buy/pearphone-11-pro-clear-case' },
          { label: 'PearPhone 11 Clear Case', href: '/buy/pearphone-11-clear-case' },
        ],
      },
    ],
  },
  {
    id: 'cellular',
    label: 'Cellular',
    href: '/cellular',
    groups: [
      {
        title: 'Explore Cellular',
        primary: true,
        links: [
          { label: 'Shop All Cellular', href: '/cellular' },
          { label: 'Shop All Phones', href: '/cellular/phones' },
          { label: 'Shop Plans', href: '/cellular/plans' },
        ],
      },
      {
        title: 'More Cellular',
        links: [
          { label: 'Coverage', href: '/cellular/coverage' },
          { label: 'Switch & Activate', href: '/cellular/switch' },
          { label: 'Compare Plans', href: '/cellular/plans#compare' },
          { label: 'Cellular Support', href: '/cellular/support' },
        ],
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    href: '/about-pear',
    groups: [
      {
        title: 'About Pear',
        primary: true,
        links: [
          { label: 'About Pear', href: '/about-pear' },
          { label: 'Newsroom', href: '/newsroom' },
          { label: 'Events', href: '/events' },
        ],
      },
      {
        title: 'Managment',
        links: [{ label: 'Prosessing Architecture', href: '/prosessing-architecture' }],
      },
      {
        title: 'Contact',
        links: [{ label: 'Email Pear', href: `mailto:${CONTACT_EMAIL}` }],
      },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    href: '/support',
    groups: [
      {
        title: 'Explore Support',
        primary: true,
        links: [
          { label: 'Support Home', href: '/support' },
          { label: 'Setup your Pear', href: '/pear/setup-your-pear' },
          { label: 'Identify your PearPhone', href: '/phone/identify-your-pearphone' },
        ],
      },
      {
        title: 'Get Help',
        links: [
          { label: 'Order Status', href: '/orders' },
          { label: 'Contact Pear', href: `mailto:${CONTACT_EMAIL}` },
        ],
      },
    ],
  },
]

/** Page titles for every transferred page (used in <title> and search). */
export const pageTitles: Record<string, string> = {
  '': 'Pear',
  'about-pear': 'About Pear',
  events: 'Events',
  newsroom: 'Newsroom',
  'prosessing-architecture': 'Prosessing Architecture',
  'pear/explore-all-pear': 'Explore all Pear',
  'pear/pearbook-pro': 'PearBook Pro',
  'pear/pearbook-air': 'PearBook Air',
  'pear/pearbook': 'PearBook',
  'pear/ipear': 'iPear',
  'pear/setup-your-pear': 'Setup your Pear',
  'phone/explore-pearphone': 'Explore PearPhone',
  'phone/pearphone-11-pro': 'PearPhone 11 Pro',
  'phone/pearphone-11': 'PearPhone 11',
  'phone/pearphone-mini': 'PearPhone Mini',
  'phone/pearphone-x': 'PearPhone X',
  'phone/identify-your-pearphone': 'Identify your PearPhone',
  'phone/why-pearphone': 'Why PearPhone?',
  'pad/pearpad-pearpad-pro': 'PearPad & PearPad Pro',
  'pad/pearpad-air': 'PearPad Air',
  pearos: 'pearOS',
  'pearos/services': 'Services',
  'pearos/chatneo': 'ChatNeo',
  'accessories/peartag': 'PearTag',
  'audio-home': 'Audio & Home',
  'audio-home/pear-tv': 'Pear TV',
  'audio-home/pearpod': 'PearPod',
  'audio-home/airbuds': 'AirBuds',
  'buy/pear-tv': 'Buy Pear TV',
  'buy/pearpod': 'Buy PearPod',
  'buy/airbuds': 'Buy AirBuds',
  'buy/universal-disk-drive': 'Buy Pear Universal Disk Drive',
  cellular: 'Pear Cellular',
  'cellular/phones': 'Shop All Phones',
  'cellular/plans': 'Cellular Plans',
  'cellular/coverage': 'Coverage',
  'cellular/switch': 'Switch to Pear Cellular',
  'cellular/support': 'Cellular Support',
  'cellular/ophone': 'Explore oPhone',
  'cellular/banana': 'Explore Banana',
  'buy/ophone-14-pro': 'Buy oPhone 14 Pro',
  'buy/ophone-14': 'Buy oPhone 14',
  'buy/banana-13-pro': 'Buy Banana 13 Pro',
  'buy/banana-13': 'Buy Banana 13',
}

/** Category landing pages generated for menus that had no page on the original site. */
export const categoryLandings: Record<string, { category: CategoryId; title: string; tagline: string }> = {
  pad: { category: 'pad', title: 'PearPad', tagline: 'Super. Power. Thintastic.' },
  accessories: { category: 'accessories', title: 'Accessories', tagline: 'Essentials that go perfectly with your Pear.' },
}

export function isExternal(href: string) {
  return /^(https?:|mailto:)/.test(href)
}
