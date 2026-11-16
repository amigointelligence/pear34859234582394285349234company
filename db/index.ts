import { Pool } from 'pg'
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

const connectionString =
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.DEV_DATABASE_URL ||
  ''

let dbInstance: any
let pgPool: Pool | null = null

if (connectionString) {
  try {
    const { drizzle } = await import('drizzle-orm/node-postgres')
    pgPool = new Pool({
      connectionString,
      max: 5,
    })
    dbInstance = drizzle({ client: pgPool, schema })
  } catch (err) {
    console.warn('[DB] Database connection failed, falling back to local store', err)
    pgPool = null
  }
}

export const hasDatabase = Boolean(pgPool && dbInstance)

let schemaPromise: Promise<boolean> | null = null

/**
 * Ensures PostgreSQL tables exist on fresh Vercel / cloud databases.
 * Returns true if Postgres is ready, or false to signal fallback mode.
 */
export async function ensureDbSchema(): Promise<boolean> {
  if (!pgPool) return false
  if (!schemaPromise) {
    schemaPromise = (async () => {
      try {
        await pgPool!.query(`
          CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT NOT NULL,
            first_name TEXT,
            last_name TEXT,
            confirmed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);

          CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            email TEXT NOT NULL,
            shipping JSONB NOT NULL,
            items JSONB NOT NULL,
            delivery_method TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            subtotal INTEGER NOT NULL,
            shipping_cost INTEGER NOT NULL,
            total INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS orders_email_idx ON orders (email);
          CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders (user_id);

          CREATE TABLE IF NOT EXISTS devices (
            serial TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            order_id TEXT NOT NULL,
            nickname TEXT,
            os_version TEXT NOT NULL,
            os_updated_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS devices_user_id_idx ON devices (user_id);

          CREATE TABLE IF NOT EXISTS subscriptions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            user_email TEXT NOT NULL,
            service_id TEXT NOT NULL,
            plan_id TEXT NOT NULL,
            term TEXT NOT NULL,
            price_cents INTEGER NOT NULL,
            status TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            renews_at TIMESTAMPTZ NOT NULL,
            cancels_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions (user_id);
          CREATE INDEX IF NOT EXISTS subscriptions_email_idx ON subscriptions (user_email);
        `)
        return true
      } catch (err) {
        console.warn('[DB] Schema initialization failed, falling back to local store:', err)
        schemaPromise = null
        return false
      }
    })()
  }
  return schemaPromise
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
