import { index, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export interface OrderLine {
  productId: string
  name: string
  /** Human-readable chosen options, e.g. ["Sunset", "512GB", "Unlocked", "eSIM"] */
  summary: Array<string>
  image: string
  quantity: number
  /** Price of one unit in cents, computed on the server */
  unitPrice: number
}

export interface ShippingAddress {
  firstName: string
  lastName: string
  street: string
  apt?: string
  city: string
  region: string
  postalCode: string
  country: 'US' | 'CA' | 'GB'
  phone: string
}

/** Fictional Pear Store orders. No payment is ever taken. */
export const orders = pgTable(
  'orders',
  {
    id: text().primaryKey(),
    /** Netlify Identity user id when the order was placed while signed in to a Pear Account */
    userId: text('user_id'),
    email: text().notNull(),
    shipping: jsonb().$type<ShippingAddress>().notNull(),
    items: jsonb().$type<Array<OrderLine>>().notNull(),
    deliveryMethod: text('delivery_method').notNull(),
    paymentMethod: text('payment_method').notNull(),
    subtotal: integer().notNull(),
    shippingCost: integer('shipping_cost').notNull(),
    total: integer().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('orders_email_idx').on(t.email), index('orders_user_id_idx').on(t.userId)],
)

export type Order = typeof orders.$inferSelect

/**
 * Per-device state for devices bought on a Pear Account. Devices themselves come from orders
 * (one per unit, keyed by its serial number); this table stores what the owner can change.
 */
export const devices = pgTable(
  'devices',
  {
    serial: text().primaryKey(),
    userId: text('user_id').notNull(),
    orderId: text('order_id').notNull(),
    /** Custom device name, e.g. "Sam's PearPhone" */
    nickname: text(),
    /** Installed pearOS version, e.g. "11.0" */
    osVersion: text('os_version').notNull(),
    osUpdatedAt: timestamp('os_updated_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('devices_user_id_idx').on(t.userId)],
)

export type DeviceRow = typeof devices.$inferSelect

/**
 * Pear Accounts table for secure user registration and sign-in.
 */
export const users = pgTable(
  'users',
  {
    id: text().primaryKey(),
    email: text().notNull(),
    passwordHash: text('password_hash').notNull(),
    name: text().notNull(),
    firstName: text('first_name'),
    lastName: text('last_name'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('users_email_idx').on(t.email)],
)

export type UserRow = typeof users.$inferSelect

/**
 * Pear subscriptions table for managing services (Pear One, Music, TV+, Cloud, etc.)
 */
export const subscriptions = pgTable(
  'subscriptions',
  {
    id: text().primaryKey(),
    userId: text('user_id').notNull(),
    userEmail: text('user_email').notNull(),
    serviceId: text('service_id').notNull(),
    planId: text('plan_id').notNull(),
    term: text().notNull(), // 'monthly' | 'annual'
    priceCents: integer('price_cents').notNull(),
    status: text().notNull(), // 'active' | 'cancelled' | 'paused'
    paymentMethod: text('payment_method').notNull(), // 'pearpay' | 'card' | 'balance'
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    renewsAt: timestamp('renews_at', { withTimezone: true }).notNull(),
    cancelsAt: timestamp('cancels_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('subscriptions_user_id_idx').on(t.userId), index('subscriptions_email_idx').on(t.userEmail)],
)

export type SubscriptionRow = typeof subscriptions.$inferSelect
