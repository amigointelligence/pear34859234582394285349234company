import * as schema from './schema.js'
import type { Order } from './schema.js'

// In-memory store for orders when database is offline or not configured
const inMemoryOrders: Order[] = [
  {
    id: 'P0412345678',
    userId: 'usr_demo',
    email: 'lucasmack0920@gmail.com',
    shipping: {
      firstName: 'Lucas',
      lastName: 'Mack',
      street: '1 Infinite Loop',
      apt: 'Suite 100',
      city: 'Cupertino',
      region: 'CA',
      postalCode: '95014',
      country: 'US',
      phone: '555-0199',
    },
    items: [
      {
        productId: 'pearphone-11-pro',
        name: 'PearPhone 11 Pro',
        summary: ['Sunset', '512GB', 'Unlocked', 'eSIM'],
        image: '/img/pear/colours/11-pro-sunset.png',
        quantity: 1,
        unitPrice: 119900,
      },
    ],
    deliveryMethod: 'standard',
    paymentMethod: 'pearpay',
    subtotal: 119900,
    shippingCost: 0,
    total: 119900,
    createdAt: new Date('2026-11-01T10:00:00Z'),
  },
]

function extractConditions(condition: any): { isOr: boolean; conditions: Array<{ col: string; val: any }> } {
  if (!condition) return { isOr: false, conditions: [] }
  const conditions: Array<{ col: string; val: any }> = []
  let isOr = false

  function walk(c: any) {
    if (!c) return
    const chunks = c.queryChunks || []
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      if (typeof chunk === 'object' && chunk && 'value' in chunk && Array.isArray(chunk.value)) {
        if (chunk.value.some((v: any) => typeof v === 'string' && v.toLowerCase().includes('or'))) {
          isOr = true
        }
      }
      if (chunk?.name && chunks[i + 2]?.value !== undefined) {
        conditions.push({ col: chunk.name, val: chunks[i + 2].value })
      }
      if (chunk?.queryChunks) walk(chunk)
    }
  }

  walk(condition)
  return { isOr, conditions }
}

function matchesOrder(order: Order, condition: any): boolean {
  const { isOr, conditions } = extractConditions(condition)
  if (conditions.length === 0) return true

  const testCondition = (c: { col: string; val: any }) => {
    const col = c.col.toLowerCase()
    const val = c.val
    if (col === 'id') return order.id === val
    if (col === 'email') return order.email.toLowerCase() === String(val).toLowerCase()
    if (col === 'user_id' || col === 'userid') return order.userId === val
    return true
  }

  if (isOr) {
    return conditions.some(testCondition)
  }
  return conditions.every(testCondition)
}

let dbInstance: any

// Connect to database if DEV_DATABASE_URL, DATABASE_URL, or POSTGRES_URL (Vercel) is provided.
// Never connects to production Netlify database.
const connectionString = process.env.DEV_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL

if (connectionString) {
  try {
    const { drizzle } = await import('drizzle-orm/node-postgres')
    dbInstance = drizzle(connectionString, { schema })
  } catch (err) {
    console.warn('[DB] Database connection failed, falling back to local store', err)
  }
}

if (!dbInstance) {
  dbInstance = {
    insert: (_table: any) => ({
      values: (val: any) => {
        const orderRecord: Order = {
          id: val.id,
          userId: val.userId ?? null,
          email: val.email,
          shipping: val.shipping,
          items: val.items,
          deliveryMethod: val.deliveryMethod,
          paymentMethod: val.paymentMethod,
          subtotal: val.subtotal,
          shippingCost: val.shippingCost,
          total: val.total,
          createdAt: val.createdAt instanceof Date ? val.createdAt : new Date(),
        }
        inMemoryOrders.unshift(orderRecord)
        return {
          returning: async () => [{ id: orderRecord.id }],
          then: (resolve: any) => resolve([{ id: orderRecord.id }]),
        }
      },
    }),
    select: (fields?: any) => ({
      from: (_table: any) => ({
        where: (condition: any) => {
          const runFilter = () => inMemoryOrders.filter((o) => matchesOrder(o, condition))
          return {
            orderBy: (..._args: any[]) => ({
              limit: async (n: number) => {
                const list = runFilter()
                return list.slice(0, n)
              },
            }),
            limit: async (n: number) => {
              const list = runFilter()
              const slice = list.slice(0, n)
              if (fields && fields.id) {
                return slice.map((o) => ({ id: o.id }))
              }
              return slice
            },
            then: (resolve: any) => resolve(runFilter()),
          }
        },
      }),
    }),
  }
}

export const db = dbInstance
