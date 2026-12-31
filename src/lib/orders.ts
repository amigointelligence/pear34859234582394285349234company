import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { Order, OrderLine } from '../../db/schema'
import { activeGroups, deliveryMethods, displayName, getBuyProduct, imageFor, optionSummary, pearCarePlans, priceFor } from '@/data/catalog'

const lineInput = z.object({
  productId: z.string().min(1).max(60),
  selection: z.record(z.string().max(20), z.string().max(40)),
  care: z.enum(['lite', 'extended', 'max']).optional(),
  quantity: z.number().int().min(1).max(10),
})

const text = (max: number) => z.string().trim().min(1).max(max)

const placeOrderInput = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  shipping: z.object({
    firstName: text(60),
    lastName: text(60),
    street: text(120),
    apt: z.string().trim().max(60).optional(),
    city: text(80),
    region: text(80),
    postalCode: text(20),
    country: z.enum(['US', 'CA', 'GB']),
    phone: text(30),
  }),
  deliveryMethod: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['pearpay', 'card', 'giftcard']),
  lines: z.array(lineInput).min(1).max(30),
})

/** Order numbers look like "P0412345678": P + 10 random digits. */
export function newOrderId() {
  const digits = crypto.getRandomValues(new Uint32Array(2))
  return 'P' + ((digits[0] % 100000) * 100000 + (digits[1] % 100000)).toString().padStart(10, '0')
}

/** Rebuild every line from the catalog. Client-sent prices and labels are never trusted. */
export function buildLines(lines: z.infer<typeof lineInput>[]): Array<OrderLine> {
  const out: Array<OrderLine> = []
  for (const l of lines) {
    const product = getBuyProduct(l.productId)
    if (!product) throw new Error('One of the items in your bag is no longer available.')
    const required = activeGroups(product, l.selection)
    for (const g of required) {
      if (!g.options.some((o) => o.id === l.selection[g.id])) throw new Error(`Please choose a ${g.title.replace('.', '').toLowerCase()} for ${product.name}.`)
    }
    const selection = Object.fromEntries(required.map((g) => [g.id, l.selection[g.id]]))
    const name = displayName(product, selection)
    const summary = optionSummary(product, selection)
    out.push({ productId: product.id, name, summary, image: imageFor(product, selection), quantity: l.quantity, unitPrice: priceFor(product, selection) })
    if (l.care) {
      if (!product.care) throw new Error(`PearCare isn't available for ${product.name}.`)
      const plan = pearCarePlans.find((p) => p.id === l.care)!
      out.push({
        productId: `pearcare-${plan.id}`,
        name: `${plan.label} for ${name}`,
        summary: [plan.term],
        image: '/img/pear/logo.png',
        quantity: l.quantity,
        unitPrice: plan.price,
      })
    }
  }
  return out
}

export const placeOrder = createServerFn({ method: 'POST' })
  .validator(placeOrderInput)
  .handler(async ({ data }) => {
    const { db, ensureDbSchema, hasDatabase } = await import('../../db/index')
    if (hasDatabase) await ensureDbSchema()
    const { orders } = await import('../../db/schema')
    const { getAccountUser } = await import('./account')
    const user = await getAccountUser().catch(() => null)
    const items = buildLines(data.lines)
    const delivery = deliveryMethods.find((d) => d.id === data.deliveryMethod)!
    const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0)
    const [row] = await db
      .insert(orders)
      .values({
        id: newOrderId(),
        userId: user?.id ?? null,
        email: data.email,
        shipping: { ...data.shipping, apt: data.shipping.apt || undefined },
        items,
        deliveryMethod: delivery.id,
        paymentMethod: data.paymentMethod,
        subtotal,
        shippingCost: delivery.price,
        total: subtotal + delivery.price,
      })
      .returning({ id: orders.id })
    return { id: row.id }
  })

const pearCareOrderInput = z.object({
  planId: z.enum(['lite', 'extended', 'max']),
  email: z.string().trim().toLowerCase().email().max(200),
  paymentMethod: z.enum(['pearpay', 'card', 'giftcard']),
  deviceName: text(120),
  deviceSerial: z.string().trim().max(40).optional(),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
})

export function buildPearCareOrderLine(data: {
  planId: 'lite' | 'extended' | 'max'
  deviceName: string
  deviceSerial?: string
}): OrderLine {
  const plan = pearCarePlans.find((p) => p.id === data.planId)!
  const summary: Array<string> = [plan.term]
  if (data.deviceSerial) summary.push(`Serial: ${data.deviceSerial}`)
  return {
    productId: `pearcare-${plan.id}`,
    name: `${plan.label} for ${data.deviceName}`,
    summary,
    image: '/img/pearcare/pearcare-logo-red.png',
    quantity: 1,
    unitPrice: plan.price,
  }
}

export const placePearCareOrder = createServerFn({ method: 'POST' })
  .validator(pearCareOrderInput)
  .handler(async ({ data }) => {
    const { db, ensureDbSchema, hasDatabase } = await import('../../db/index')
    if (hasDatabase) await ensureDbSchema()
    const { orders } = await import('../../db/schema')
    const { getAccountUser } = await import('./account')
    const user = await getAccountUser().catch(() => null)
    const item = buildPearCareOrderLine({
      planId: data.planId,
      deviceName: data.deviceName,
      deviceSerial: data.deviceSerial || undefined,
    })
    const nameParts = (user?.name || '').trim().split(/\s+/)
    const [row] = await db
      .insert(orders)
      .values({
        id: newOrderId(),
        userId: user?.id ?? null,
        email: data.email,
        shipping: {
          firstName: data.firstName || nameParts[0] || 'Pear',
          lastName: data.lastName || nameParts.slice(1).join(' ') || 'Member',
          street: 'Digital Coverage Plan',
          city: 'Cupertino',
          region: 'CA',
          postalCode: '95014',
          country: 'US',
          phone: 'N/A',
        },
        items: [item],
        deliveryMethod: 'standard',
        paymentMethod: data.paymentMethod,
        subtotal: item.unitPrice,
        shippingCost: 0,
        total: item.unitPrice,
      })
      .returning({ id: orders.id })
    return { id: row.id }
  })

/** What the order page may show to anyone holding the order number: no street, phone or full email. */
export type PublicOrder = Omit<Order, 'createdAt' | 'email' | 'shipping' | 'userId'> & {
  createdAt: string
  email: string
  shipping: Pick<Order['shipping'], 'firstName' | 'lastName' | 'city' | 'region' | 'country'>
}

const maskEmail = (e: string) => e.replace(/^(.)(.*)(@.*)$/, (_, a: string, b: string, c: string) => a + '•'.repeat(Math.min(6, b.length)) + c)

const toPublic = ({ userId: _userId, ...o }: Order): PublicOrder => ({
  ...o,
  createdAt: o.createdAt.toISOString(),
  email: maskEmail(o.email),
  shipping: { firstName: o.shipping.firstName, lastName: o.shipping.lastName, city: o.shipping.city, region: o.shipping.region, country: o.shipping.country },
})

const orderId = z.string().trim().toUpperCase().regex(/^P\d{10}$/)

/** Look up an order by its number (used right after checkout). */
export const getOrder = createServerFn({ method: 'GET' })
  .validator(z.object({ id: orderId }))
  .handler(async ({ data }): Promise<PublicOrder | null> => {
    const { db, ensureDbSchema, hasDatabase } = await import('../../db/index')
    if (hasDatabase) await ensureDbSchema()
    const { orders } = await import('../../db/schema')
    const { eq } = await import('drizzle-orm')
    const [row] = await db.select().from(orders).where(eq(orders.id, data.id)).limit(1)
    return row ? toPublic(row) : null
  })

/** Order Status lookup: requires both the order number and the email used at checkout. */
export const findOrder = createServerFn({ method: 'POST' })
  .validator(z.object({ id: orderId, email: z.string().trim().toLowerCase().email().max(200) }))
  .handler(async ({ data }) => {
    const { db, ensureDbSchema, hasDatabase } = await import('../../db/index')
    if (hasDatabase) await ensureDbSchema()
    const { orders } = await import('../../db/schema')
    const { and, eq } = await import('drizzle-orm')
    const [row] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.id, data.id), eq(orders.email, data.email)))
      .limit(1)
    return row ? { id: row.id } : null
  })
