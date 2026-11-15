import fs from 'node:fs'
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

const DEV_DATA_DIR = path.resolve(process.cwd(), '.dev_data')
const DEV_SUBSCRIPTIONS_FILE = path.join(DEV_DATA_DIR, 'subscriptions.json')

// In-memory fallback cache
let memorySubscriptions: AccountSubscription[] = [
  {
    id: 'sub_one_demo',
    userId: 'usr_demo',
    userEmail: 'lucasmack0920@gmail.com',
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
    userId: 'usr_demo',
    userEmail: 'lucasmack0920@gmail.com',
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

function loadSubscriptions(): AccountSubscription[] {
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

function persistSubscriptions(subs: AccountSubscription[]) {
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
  const digits = crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000
  return `sub_${digits}`
}

/** Fetch subscriptions for current logged in user (or fallback demo user) */
export const getAccountSubscriptions = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AccountSubscription[]> => {
    const user = await getAccountUser()
    const all = loadSubscriptions()
    if (!user) {
      // Guest or demo
      return all.filter((s) => s.userEmail === 'lucasmack0920@gmail.com' || s.userId === 'usr_demo')
    }
    const filtered = all.filter(
      (s) => s.userId === user.id || (user.email && s.userEmail.toLowerCase() === user.email.toLowerCase()),
    )
    return filtered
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
    const email = user?.email || data.userEmail || 'lucasmack0920@gmail.com'
    const userId = user?.id || 'usr_demo'

    const all = loadSubscriptions()
    const existingIndex = all.findIndex(
      (s) =>
        s.serviceId === data.serviceId &&
        (s.userId === userId || (email && s.userEmail.toLowerCase() === email.toLowerCase())),
    )

    const now = new Date().toISOString()
    const renewsAt = computeRenewalDate(service.trialDays, data.term)

    if (existingIndex >= 0) {
      // Update existing subscription
      all[existingIndex] = {
        ...all[existingIndex],
        planId: data.planId,
        term: data.term,
        priceCents,
        status: 'active',
        paymentMethod: data.paymentMethod,
        renewsAt,
        cancelsAt: undefined,
        updatedAt: now,
      }
      persistSubscriptions(all)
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
      startedAt: now,
      renewsAt,
      createdAt: now,
      updatedAt: now,
    }

    all.unshift(newSub)
    persistSubscriptions(all)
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
    const all = loadSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    const service = getService(sub.serviceId)
    if (!service) throw new Error('Service not found.')
    const plan = service.plans.find((p) => p.id === data.planId)
    if (!plan) throw new Error('Plan not found.')

    const priceCents = data.term === 'annual' ? plan.annualPriceCents : plan.monthlyPriceCents

    // Recalculate renewal date based on new term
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

    persistSubscriptions(all)
    return all[index]
  })

const cancelSubscriptionInput = z.object({
  id: z.string(),
})

/** Cancel subscription: user keeps access until end of current billing cycle */
export const cancelSubscriptionFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => cancelSubscriptionInput.parse(d))
  .handler(async ({ data }) => {
    const all = loadSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    all[index] = {
      ...sub,
      status: 'cancelled',
      cancelsAt: sub.renewsAt,
      updatedAt: new Date().toISOString(),
    }

    persistSubscriptions(all)
    return all[index]
  })

const reactivateSubscriptionInput = z.object({
  id: z.string(),
})

/** Reactivate cancelled subscription */
export const reactivateSubscriptionFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => reactivateSubscriptionInput.parse(d))
  .handler(async ({ data }) => {
    const all = loadSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    const sub = all[index]
    all[index] = {
      ...sub,
      status: 'active',
      cancelsAt: undefined,
      updatedAt: new Date().toISOString(),
    }

    persistSubscriptions(all)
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
    const all = loadSubscriptions()
    const index = all.findIndex((s) => s.id === data.id)
    if (index < 0) throw new Error('Subscription not found.')

    all[index] = {
      ...all[index],
      paymentMethod: data.paymentMethod,
      updatedAt: new Date().toISOString(),
    }

    persistSubscriptions(all)
    return all[index]
  })
