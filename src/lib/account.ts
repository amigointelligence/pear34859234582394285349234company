import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'
import type { Order, OrderLine } from '../../db/schema'
import { getBuyProduct } from '@/data/catalog'

export interface AccountUser {
  id: string
  email: string
  name: string
}

const toAccount = (u: { id: string; email?: string; name?: string }): AccountUser => ({ id: u.id, email: u.email ?? '', name: u.name ?? '' })

export const getAccountUser = createServerFn({ method: 'GET' }).handler(async (): Promise<AccountUser | null> => {
  // Local dev sign-in emulator (see src/lib/auth.ts). Never trusted outside dev.
  if (import.meta.env.DEV) {
    try {
      const { getCookie } = await import('@tanstack/react-start/server')
      const token = getCookie('nf_jwt')
      if (token) {
        const { verifySessionToken, findUserById } = await import('./auth')
        const claims = verifySessionToken(token)
        if (claims?.sub) {
          const u = await findUserById(claims.sub)
          if (u) return { id: u.id, email: u.email, name: u.name }
        }
      }
    } catch {
      // Continue to Netlify Identity
    }
  }

  try {
    const user = await getUser()
    return user ? toAccount(user) : null
  } catch {
    return null
  }
})

export const requireAccount = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const user = await getAccountUser()
  if (!user) throw new Error('Sign in to your Pear Account to continue.')
  return next({ context: { user } })
})

export interface AccountOrder {
  id: string
  createdAt: string
  deliveryMethod: string
  total: number
  items: Array<OrderLine>
  city: string
}

export interface AccountDevice {
  serial: string
  productId: string
  name: string
  kind: string
  summary: Array<string>
  image: string
  orderId: string
  orderedAt: string
  deliveryMethod: string
  care?: { plan: string; years: number }
}

/** Orders placed while signed in, plus earlier orders placed with the same (confirmed) account email. */
async function loadOrders(user: AccountUser): Promise<Array<Order>> {
  const { db } = await import('../../db/index')
  const { orders } = await import('../../db/schema')
  const { desc, eq, or } = await import('drizzle-orm')
  return db
    .select()
    .from(orders)
    .where(user.email ? or(eq(orders.userId, user.id), eq(orders.email, user.email.toLowerCase())) : eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt))
    .limit(100)
}

/** Fake but stable serial numbers, e.g. "PRF3K9Q2LX7M". */
function serialFor(orderId: string, line: number, unit: number) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'
  let n = BigInt(orderId.slice(1)) * 131n + BigInt(line * 17 + unit * 7919 + 1)
  let out = ''
  for (let i = 0; i < 10; i++) {
    out += alphabet[Number(n % 34n)]
    n = n / 34n + BigInt(i * 7 + 3)
  }
  return 'PR' + out
}

const CARE_YEARS: Record<string, number> = { lite: 2, extended: 5, max: 10 }

export const getAccountOverview = createServerFn({ method: 'GET' })
  .middleware([requireAccount])
  .handler(async ({ context }) => {
    const rows = await loadOrders(context.user)
    const orders: Array<AccountOrder> = rows.map((o) => ({
      id: o.id,
      createdAt: o.createdAt.toISOString(),
      deliveryMethod: o.deliveryMethod,
      total: o.total,
      items: o.items,
      city: o.shipping.city,
    }))
    const devices: Array<AccountDevice> = []
    for (const o of rows) {
      o.items.forEach((item, li) => {
        const product = getBuyProduct(item.productId)
        if (!product || product.kind === 'accessory') {
          if (item.productId !== 'pro-display') return
        }
        // PearCare lines are stored right after the device they cover
        const next = o.items[li + 1]
        const planId = next?.productId.startsWith('pearcare-') ? next.productId.slice('pearcare-'.length) : undefined
        for (let u = 0; u < item.quantity; u++) {
          devices.push({
            serial: serialFor(o.id, li, u),
            productId: item.productId,
            name: item.name,
            kind: product?.kind ?? 'accessory',
            summary: item.summary,
            image: item.image,
            orderId: o.id,
            orderedAt: o.createdAt.toISOString(),
            deliveryMethod: o.deliveryMethod,
            care: planId ? { plan: next!.name.split(' for ')[0], years: CARE_YEARS[planId] ?? 2 } : undefined,
          })
        }
      })
    }
    return { user: context.user, orders, devices }
  })
