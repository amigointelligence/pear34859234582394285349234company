import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getService } from '@/data/subscriptions'
import { getAccountUser } from './account'

export interface AccountSubscription {
  id: string
  userId: string
  userEmail: string
  serviceId: string
  planId: string
  term: 'monthly' | 'annual'
  priceCents: number
  status: 'active' | 'cancelled' | 'paused'
  paymentMethod: 'pearpay' | 'card' | 'balance'
  startedAt: string
  renewsAt: string
  cancelsAt?: string
  createdAt: string
  updatedAt: string
}

const DEV_DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'pear-dev-data')
  : path.resolve(process.cwd(), '.dev_data')
const DEV_SUBSCRIPTIONS_FILE = path.join(DEV_DATA_DIR, 'subscriptions.json')

const DEMO_EMAIL = 'lucasmack0920@gmail.com'
const DEMO_USER_ID = 'usr_demo'

// In-memory fallback cache
let memorySubscriptions: AccountSubscription[] = [
  {
    id: 'sub_one_demo',
    userId: DEMO_USER_ID,
    userEmail: DEMO_EMAIL,
    serviceId: 'pear-one',
    planId: 'family',
    term: 'monthly',
    priceCents: 2595,
    status: 'active',
    paymentMethod: 'pearpay',
    startedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    renewsAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sub_cloud_demo',
    userId: DEMO_USER_ID,
    userEmail: DEMO_EMAIL,
    serviceId: 'pearcloud',
    planId: '2tb',
    term: 'annual',
    priceCents: 9999,
    status: 'active',
    paymentMethod: 'card',
    startedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    renewsAt: new Date(Date.now() + 275 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

function loadFallbackSubscriptions(): AccountSubscription[] {
  try {
    if (fs.existsSync(DEV_SUBSCRIPTIONS_FILE)) {
      const data = JSON.parse(fs.readFileSync(DEV_SUBSCRIPTIONS_FILE, 'utf-8'))
      if (Array.isArray(data) && data.length > 0) {
        return data
      }
    }
  } catch (err) {
    console.warn('[subscriptions] Failed to read file store:', err)
  }
  return memorySubscriptions
}

function persistFallbackSubscriptions(subs: AccountSubscription[]) {
  memorySubscriptions = subs
  try {
    if (!fs.existsSync(DEV_DATA_DIR)) {
      fs.mkdirSync(DEV_DATA_DIR, { recursive: true })
    }
    fs.writeFileSync(DEV_SUBSCRIPTIONS_FILE, JSON.stringify(subs, null, 2), 'utf-8')
  } catch (err) {
    console.warn('[subscriptions] Failed to write file store:', err)
  }
}

function rowToSubscription(r: any): AccountSubscription {
  return {
    id: r.id,
    userId: r.userId,
    userEmail: r.userEmail,
    serviceId: r.serviceId,
    planId: r.planId,
    term: r.term === 'annual' ? 'annual' : 'monthly',
    priceCents: r.priceCents,
    status: (r.status as AccountSubscription['status']) || 'active',
    paymentMethod: (r.paymentMethod as AccountSubscription['paymentMethod']) || 'pearpay',
    startedAt: new Date(r.startedAt).toISOString(),
    renewsAt: new Date(r.renewsAt).toISOString(),
    cancelsAt: r.cancelsAt ? new Date(r.cancelsAt).toISOString() : undefined,
    createdAt: new Date(r.createdAt).toISOString(),
    updatedAt: new Date(r.updatedAt).toISOString(),
  }
}

async function getReadyDb() {
  const { hasDatabase, ensureDbSchema, db } = await import('../../db/index')
  if (!hasDatabase) return null
  const ok = await ensureDbSchema()
  if (!ok) return null
  return db
}

async function seedDemoSubscriptionsInDb(db: any) {
  const { subscriptions } = await import('../../db/schema')
  const { eq } = await import('drizzle-orm')
  const existing = await db.select().from(subscriptions).where(eq(subscriptions.userId, DEMO_USER_ID)).limit(1)
  if (existing.length === 0) {
    for (const s of memorySubscriptions) {
      await db
        .insert(subscriptions)
        .values({
          id: s.id,
          userId: s.userId,
          userEmail: s.userEmail,
          serviceId: s.serviceId,
          planId: s.planId,
          term: s.term,
          priceCents: s.priceCents,
          status: s.status,
          paymentMethod: s.paymentMethod,
          startedAt: new Date(s.startedAt),
          renewsAt: new Date(s.renewsAt),
          cancelsAt: s.cancelsAt ? new Date(s.cancelsAt) : null,
          createdAt: new Date(s.createdAt),
          updatedAt: new Date(s.updatedAt),
        })
        .onConflictDoNothing()
    }
  }
}

/** Compute renewal date given current date, trial days, and term */
function computeRenewalDate(trialDays: number, term: 'monthly' | 'annual'): string {
  const d = new Date()
  if (trialDays > 0) {
    d.setDate(d.getDate() + trialDays)
  } else if (term === 'monthly') {
    d.setMonth(d.getMonth() + 1)
  } else {
    d.setFullYear(d.getFullYear() + 1)
  }
  return d.toISOString()
}

/** Random subscription identifier, e.g. "sub_849201" */
function newSubscriptionId() {
  const digits = (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000
  return `sub_${digits}`
}

/** Fetch subscriptions for current logged in user (or fallback demo user) */
export const getAccountSubscriptions = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AccountSubscription[]> => {
    const user = await getAccountUser()
    const targetId = user?.id || DEMO_USER_ID
    const targetEmail = (user?.email || DEMO_EMAIL).toLowerCase()

    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { desc, eq, or } = await import('drizzle-orm')
        if (targetId === DEMO_USER_ID || targetEmail === DEMO_EMAIL) {
          await seedDemoSubscriptionsInDb(db)
        }
        const rows = await db
          .select()
          .from(subscriptions)
          .where(or(eq(subscriptions.userId, targetId), eq(subscriptions.userEmail, targetEmail)))
          .orderBy(desc(subscriptions.createdAt))
        return rows.map(rowToSubscription)
      } catch (err) {
        console.warn('[subscriptions] DB read failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    return all.filter(
      (s) => s.userId === targetId || s.userEmail.toLowerCase() === targetEmail,
    )
  },
)

const subscribeInput = z.object({
  serviceId: z.string().min(1),
  planId: z.string().min(1),
  term: z.enum(['monthly', 'annual']),
  paymentMethod: z.enum(['pearpay', 'card', 'balance']),
  userEmail: z.string().email().optional(),
})

/** Create or update a subscription */
export const subscribeServiceFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => subscribeInput.parse(d))
  .handler(async ({ data }) => {
    const user = await getAccountUser()
    const service = getService(data.serviceId)
    if (!service) throw new Error('Selected service not found.')

    const plan = service.plans.find((p) => p.id === data.planId)
    if (!plan) throw new Error('Selected plan not found for this service.')

    const priceCents = data.term === 'annual' ? plan.annualPriceCents : plan.monthlyPriceCents
    const email = (user?.email || data.userEmail || DEMO_EMAIL).toLowerCase()
    const userId = user?.id || DEMO_USER_ID
    const now = new Date()
    const renewsAtIso = computeRenewalDate(service.trialDays, data.term)

    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { and, eq, or } = await import('drizzle-orm')
        const [existing] = await db
          .select()
          .from(subscriptions)
          .where(
            and(
              eq(subscriptions.serviceId, data.serviceId),
              or(eq(subscriptions.userId, userId), eq(subscriptions.userEmail, email)),
            ),
          )
          .limit(1)

        if (existing) {
          const [updated] = await db
            .update(subscriptions)
            .set({
              planId: data.planId,
              term: data.term,
              priceCents,
              status: 'active',
              paymentMethod: data.paymentMethod,
              renewsAt: new Date(renewsAtIso),
              cancelsAt: null,
              updatedAt: now,
            })
            .where(eq(subscriptions.id, existing.id))
            .returning()
          return rowToSubscription(updated)
        }

        const newId = newSubscriptionId()
        const [inserted] = await db
          .insert(subscriptions)
          .values({
            id: newId,
            userId,
            userEmail: email,
            serviceId: data.serviceId,
            planId: data.planId,
            term: data.term,
            priceCents,
            status: 'active',
            paymentMethod: data.paymentMethod,
            startedAt: now,
            renewsAt: new Date(renewsAtIso),
            createdAt: now,
            updatedAt: now,
          })
          .returning()
        return rowToSubscription(inserted)
      } catch (err) {
        console.warn('[subscriptions] DB subscribe failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    const existingIndex = all.findIndex(
      (s) =>
        s.serviceId === data.serviceId &&
        (s.userId === userId || (email && s.userEmail.toLowerCase() === email)),
    )

    const nowIso = now.toISOString()
    if (existingIndex >= 0) {
      all[existingIndex] = {
        ...all[existingIndex],
        planId: data.planId,
        term: data.term,
        priceCents,
        status: 'active',
        paymentMethod: data.paymentMethod,
        renewsAt: renewsAtIso,
        cancelsAt: undefined,
        updatedAt: nowIso,
      }
      persistFallbackSubscriptions(all)
      return all[existingIndex]
    }

    const newSub: AccountSubscription = {
      id: newSubscriptionId(),
      userId,
      userEmail: email,
      serviceId: data.serviceId,
      planId: data.planId,
      term: data.term,
      priceCents,
      status: 'active',
      paymentMethod: data.paymentMethod,
      startedAt: nowIso,
      renewsAt: renewsAtIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    all.unshift(newSub)
    persistFallbackSubscriptions(all)
    return newSub
  })

const updateSubscriptionInput = z.object({
  id: z.string(),
  planId: z.string(),
  term: z.enum(['monthly', 'annual']),
})

/** Change payment term or plan */
export const updateSubscriptionPlanFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => updateSubscriptionInput.parse(d))
  .handler(async ({ data }) => {
    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { eq } = await import('drizzle-orm')
        const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, data.id)).limit(1)
        if (!sub) throw new Error('Subscription not found.')
        const service = getService(sub.serviceId)
        if (!service) throw new Error('Service not found.')
        const plan = service.plans.find((p) => p.id === data.planId)
        if (!plan) throw new Error('Plan not found.')
        const priceCents = data.term === 'annual' ? plan.annualPriceCents : plan.monthlyPriceCents
        const nextRenew = new Date()
        if (data.term === 'annual') nextRenew.setFullYear(nextRenew.getFullYear() + 1)
        else nextRenew.setMonth(nextRenew.getMonth() + 1)
        const [updated] = await db
          .update(subscriptions)
          .set({
            planId: data.planId,
            term: data.term,
            priceCents,
            status: 'active',
            cancelsAt: null,
            renewsAt: nextRenew,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, data.id))
          .returning()
        return rowToSubscription(updated)
      } catch (err) {
        if (err instanceof Error && (err.message === 'Subscription not found.' || err.message === 'Service not found.' || err.message === 'Plan not found.')) throw err
        console.warn('[subscriptions] DB updateSubscriptionPlan failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    const service = getService(sub.serviceId)
    if (!service) throw new Error('Service not found.')
    const plan = service.plans.find((p) => p.id === data.planId)
    if (!plan) throw new Error('Plan not found.')

    const priceCents = data.term === 'annual' ? plan.annualPriceCents : plan.monthlyPriceCents
    const nextRenew = new Date()
    if (data.term === 'annual') {
      nextRenew.setFullYear(nextRenew.getFullYear() + 1)
    } else {
      nextRenew.setMonth(nextRenew.getMonth() + 1)
    }

    all[index] = {
      ...sub,
      planId: data.planId,
      term: data.term,
      priceCents,
      status: 'active',
      cancelsAt: undefined,
      renewsAt: nextRenew.toISOString(),
      updatedAt: new Date().toISOString(),
    }

    persistFallbackSubscriptions(all)
    return all[index]
  })

const cancelSubscriptionInput = z.object({
  id: z.string(),
})

/** Cancel subscription: user keeps access until end of current billing cycle */
export const cancelSubscriptionFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => cancelSubscriptionInput.parse(d))
  .handler(async ({ data }) => {
    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { eq } = await import('drizzle-orm')
        const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, data.id)).limit(1)
        if (!sub) throw new Error('Subscription not found.')
        const [updated] = await db
          .update(subscriptions)
          .set({ status: 'cancelled', cancelsAt: sub.renewsAt, updatedAt: new Date() })
          .where(eq(subscriptions.id, data.id))
          .returning()
        return rowToSubscription(updated)
      } catch (err) {
        if (err instanceof Error && err.message === 'Subscription not found.') throw err
        console.warn('[subscriptions] DB cancelSubscription failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    all[index] = {
      ...sub,
      status: 'cancelled',
      cancelsAt: sub.renewsAt,
      updatedAt: new Date().toISOString(),
    }

    persistFallbackSubscriptions(all)
    return all[index]
  })

const reactivateSubscriptionInput = z.object({
  id: z.string(),
})

/** Reactivate cancelled subscription */
export const reactivateSubscriptionFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => reactivateSubscriptionInput.parse(d))
  .handler(async ({ data }) => {
    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { eq } = await import('drizzle-orm')
        const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, data.id)).limit(1)
        if (!sub) throw new Error('Subscription not found.')
        const [updated] = await db
          .update(subscriptions)
          .set({ status: 'active', cancelsAt: null, updatedAt: new Date() })
          .where(eq(subscriptions.id, data.id))
          .returning()
        return rowToSubscription(updated)
      } catch (err) {
        if (err instanceof Error && err.message === 'Subscription not found.') throw err
        console.warn('[subscriptions] DB reactivateSubscription failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    all[index] = {
      ...sub,
      status: 'active',
      cancelsAt: undefined,
      updatedAt: new Date().toISOString(),
    }

    persistFallbackSubscriptions(all)
    return all[index]
  })

const updatePaymentInput = z.object({
  id: z.string(),
  paymentMethod: z.enum(['pearpay', 'card', 'balance']),
})

/** Update payment method */
export const updateSubscriptionPaymentFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => updatePaymentInput.parse(d))
  .handler(async ({ data }) => {
    const db = await getReadyDb()
    if (db) {
      try {
        const { subscriptions } = await import('../../db/schema')
        const { eq } = await import('drizzle-orm')
        const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, data.id)).limit(1)
        if (!sub) throw new Error('Subscription not found.')
        const [updated] = await db
          .update(subscriptions)
          .set({ paymentMethod: data.paymentMethod, updatedAt: new Date() })
          .where(eq(subscriptions.id, data.id))
          .returning()
        return rowToSubscription(updated)
      } catch (err) {
        if (err instanceof Error && err.message === 'Subscription not found.') throw err
        console.warn('[subscriptions] DB updateSubscriptionPayment failed, using fallback:', err)
      }
    }

    const all = loadFallbackSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    all[index] = {
      ...all[index],
      paymentMethod: data.paymentMethod,
      updatedAt: new Date().toISOString(),
    }

    persistFallbackSubscriptions(all)
    return all[index]
  })
