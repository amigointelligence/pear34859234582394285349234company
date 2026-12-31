/**
 * Pear Cellular plans, device lineup, and helpers.
 * Shared across navigation, Cellular pages, phone configurators, and order validation.
 */

export type CellularPlanId = 'lite' | 'plus' | 'max'

export interface CellularPlan {
  id: CellularPlanId
  name: string
  network: '13G+' | '14G' | '14G+'
  monthlyCents: number
  priceLabel: string
  data: string
  hotspot: string
  roaming: string
  tagline: string
  featured?: boolean
}

export const cellularPlans: Array<CellularPlan> = [
  {
    id: 'lite',
    name: 'Lite',
    network: '13G+',
    monthlyCents: 999,
    priceLabel: '$9.99',
    data: 'Unlimited talk, text & 15GB high-speed',
    hotspot: '5GB hotspot',
    roaming: 'US & Canada',
    tagline: 'Simple everyday coverage.',
  },
  {
    id: 'plus',
    name: 'Plus',
    network: '14G',
    monthlyCents: 1599,
    priceLabel: '$15.99',
    data: 'Unlimited talk, text & 50GB high-speed',
    hotspot: '20GB hotspot',
    roaming: 'US, Canada & UK',
    tagline: 'Fast 14G speed for daily use.',
    featured: true,
  },
  {
    id: 'max',
    name: 'Max',
    network: '14G+',
    monthlyCents: 3099,
    priceLabel: '$30.99',
    data: 'Unlimited talk, text & priority data',
    hotspot: 'Unlimited hotspot',
    roaming: 'Global roaming included',
    tagline: 'Peak 14G+ priority everywhere.',
  },
]

export const CELLULAR_CARRIER_ID = 'pear-cellular'

export const cellularPhoneIds = [
  'pearphone-11-pro',
  'pearphone-11',
  'pearphone-mini',
  'ophone-14-pro',
  'ophone-14',
  'banana-13-pro',
  'banana-13',
] as const
export type CellularPhoneId = (typeof cellularPhoneIds)[number]

export interface CellularShowcaseItem {
  id: string
  label: string
  deviceName: string
  href: string
  image: string
  kind: 'device' | 'plans'
}

export const cellularQuickBar: Array<CellularShowcaseItem> = [
  {
    id: 'pearphone',
    label: 'PearPhone',
    deviceName: 'PearPhone 11 Pro',
    href: '/buy/pearphone-11-pro',
    image: '/img/pear/colours/11-pro-sunset.png',
    kind: 'device',
  },
  {
    id: 'orange',
    label: 'Orange',
    deviceName: 'oPhone',
    href: '/cellular/ophone',
    image: '/assets/aistudio/Pear_Cellular_Posters_119d5d82.png',
    kind: 'device',
  },
  {
    id: 'banana',
    label: 'Banana',
    deviceName: 'Banana',
    href: '/cellular/banana',
    image: '/assets/aistudio/Pear_Cellular_Posters__1__7a402a99.png',
    kind: 'device',
  },
  {
    id: 'plans',
    label: 'Explore Plans',
    deviceName: 'Cellular Plans',
    href: '/cellular/plans',
    image: '',
    kind: 'plans',
  },
]

export function getCellularPlan(id?: string | null): CellularPlan | undefined {
  if (!id) return undefined
  return cellularPlans.find((p) => p.id === id)
}

export function formatMonthly(cents: number): string {
  return `$${(cents / 100).toFixed(2)}/mo`
}

export function isCellularPlanId(value: unknown): value is CellularPlanId {
  return value === 'lite' || value === 'plus' || value === 'max'
}
