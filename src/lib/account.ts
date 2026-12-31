import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { Order, OrderLine } from '../../db/schema'
import { getBuyProduct } from '@/data/catalog'
import { getAccountSubscriptions } from './subscriptions'

export interface AccountUser {
  id: string
  email: string
  name: string
}

type AuthResult =
  | { ok: true; user: AccountUser }
  | { ok: false; code: 'INVALID_CREDENTIALS' | 'EMAIL_EXISTS' | 'VALIDATION' | 'UNKNOWN'; error: string }

async function isHttpsRequest(): Promise<boolean> {
  try {
    const { getRequestHeader, getRequestProtocol } = await import('@tanstack/react-start/server')
    const forwardedProto = getRequestHeader('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase()
    if (forwardedProto === 'https') return true
    if (forwardedProto === 'http') return false
    const origin = getRequestHeader('origin') || getRequestHeader('referer')
    if (origin?.startsWith('https://')) return true
    if (getRequestProtocol({ xForwardedProto: true }) === 'https') return true
  } catch {
    /* ignore outside request context */
  }
  return process.env.NODE_ENV === 'production'
}

async function sessionCookieOptions() {
  const https = await isHttpsRequest()
  return {
    httpOnly: true,
    sameSite: https ? ('none' as const) : ('lax' as const),
    path: '/',
    maxAge: 7 * 86400,
    secure: https,
    ...(https ? { partitioned: true } : {}),
  }
}

async function getSessionClaimsFromRequest() {
  const { getCookie } = await import('@tanstack/react-start/server')
  const { LEGACY_SESSION_COOKIE, SESSION_COOKIE, verifySessionToken } = await import('./auth')
  const raw = getCookie(SESSION_COOKIE) || getCookie(LEGACY_SESSION_COOKIE)
  if (!raw) return null
  return verifySessionToken(raw)
}

export const getAccountUser = createServerFn({ method: 'GET' }).handler(async (): Promise<AccountUser | null> => {
  try {
    const claims = await getSessionClaimsFromRequest()
    if (!claims?.sub) return null
    const { findUserById } = await import('./auth')
    const user = await findUserById(claims.sub)
    if (user) {
      return { id: user.id, email: user.email, name: user.name }
    }
    // Stateless serverless fallback: verified HMAC-signed session claims remain valid across instances
    if (claims.email) {
      return {
        id: claims.sub,
        email: claims.email,
        name: claims.name || claims.email.split('@')[0],
      }
    }
    return null
  } catch {
    return null
  }
})

export const signInFn = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      email: z.string().trim().email(),
      password: z.string().min(1),
    }),
  )
  .handler(async ({ data }): Promise<AuthResult> => {
    try {
      const { authenticateUser, SESSION_COOKIE } = await import('./auth')
      const { setCookie } = await import('@tanstack/react-start/server')
      const { user, token } = await authenticateUser(data.email, data.password)
      setCookie(SESSION_COOKIE, token, await sessionCookieOptions())
      return { ok: true, user: { id: user.id, email: user.email, name: user.name } }
    } catch (err) {
      const { AuthActionError } = await import('./auth')
      if (err instanceof AuthActionError) {
        return {
          ok: false,
          code: err.code === 'INVALID_CREDENTIALS' ? 'INVALID_CREDENTIALS' : 'VALIDATION',
          error: err.message,
        }
      }
      return {
        ok: false,
        code: 'UNKNOWN',
        error: 'We couldn’t sign you in right now. Try again in a moment.',
      }
    }
  })

export const signUpFn = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      firstName: z.string().trim().min(1).max(80),
      lastName: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(200),
      password: z.string().min(8).max(200),
      ftuAcknowledged: z.boolean(),
    }),
  )
  .handler(async ({ data }): Promise<AuthResult> => {
    if (!data.ftuAcknowledged) {
      return {
        ok: false,
        code: 'VALIDATION',
        error: 'Please confirm you understand that Pear is part of the Fictional Tech Universe.',
      }
    }
    try {
      const { createUser, SESSION_COOKIE } = await import('./auth')
      const { setCookie } = await import('@tanstack/react-start/server')
      const fullName = `${data.firstName} ${data.lastName}`.trim()
      const { user, token } = await createUser({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName,
      })
      // Activate and sign in immediately on sign-up
      setCookie(SESSION_COOKIE, token, await sessionCookieOptions())
      return { ok: true, user: { id: user.id, email: user.email, name: user.name } }
    } catch (err) {
      const { AuthActionError } = await import('./auth')
      if (err instanceof AuthActionError) {
        return {
          ok: false,
          code: err.code === 'EMAIL_EXISTS' ? 'EMAIL_EXISTS' : 'VALIDATION',
          error: err.message,
        }
      }
      return {
        ok: false,
        code: 'UNKNOWN',
        error: 'We couldn’t create your Pear Account. Check your details and try again.',
      }
    }
  })

export const signOutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const { deleteCookie } = await import('@tanstack/react-start/server')
  const { LEGACY_SESSION_COOKIE, SESSION_COOKIE } = await import('./auth')
  const { maxAge: _maxAge, ...deleteOpts } = await sessionCookieOptions()
  deleteCookie(SESSION_COOKIE, deleteOpts)
  deleteCookie(LEGACY_SESSION_COOKIE, deleteOpts)
  return { ok: true }
})

export const requestPasswordRecoveryFn = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string().trim().email() }))
  .handler(async () => {
    // Do not reveal whether an email exists
    return { ok: true }
  })

export const requireAccount = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const user = await getAccountUser()
  if (!user) throw new Error('Sign in to your Pear Account to continue.')
  return next({ context: { user } })
})

export const updateAccountProfileFn = createServerFn({ method: 'POST' })
  .middleware([requireAccount])
  .validator(z.object({ name: z.string().trim().min(1).max(120) }))
  .handler(async ({ context, data }) => {
    const { updateUserName, SESSION_COOKIE } = await import('./auth')
    const { setCookie } = await import('@tanstack/react-start/server')
    const claims = (await getSessionClaimsFromRequest()) ?? undefined
    const { user, token } = await updateUserName(context.user.id, data.name, claims)
    setCookie(SESSION_COOKIE, token, await sessionCookieOptions())
    return { ok: true, user: { id: user.id, email: user.email, name: user.name } }
  })

export const updateAccountPasswordFn = createServerFn({ method: 'POST' })
  .middleware([requireAccount])
  .validator(z.object({ password: z.string().min(8).max(200) }))
  .handler(async ({ context, data }) => {
    const { updateUserPassword } = await import('./auth')
    const claims = (await getSessionClaimsFromRequest()) ?? undefined
    await updateUserPassword(context.user.id, data.password, claims)
    return { ok: true }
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
  supportsCellular: boolean
  cellularPlan: { planId: 'lite' | 'plus' | 'max'; source: 'account' | 'order'; updatedAt?: string } | null
}

/** Orders placed while signed in, plus earlier orders placed with the same (confirmed) account email. */
async function loadOrders(user: AccountUser): Promise<Array<Order>> {
  const { db, ensureDbSchema, hasDatabase } = await import('../../db/index')
  if (hasDatabase) await ensureDbSchema()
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

async function buildDevicesFromOrders(user: AccountUser, rows: Array<Order>): Promise<Array<AccountDevice>> {
  const { isCellularSupportedDevice, resolveDeviceCellularPlan } = await import('./cellularPlans')
  const { getDevicePlanRecordMap } = await import('./devicePlans.server')
  const planRecords = getDevicePlanRecordMap(user.id)

  // Index standalone PearCare coverage orders by device serial number
  const careBySerial = new Map<string, { plan: string; years: number; purchasedAt: string }>()
  for (const o of rows) {
    for (const item of o.items) {
      if (!item.productId.startsWith('pearcare-')) continue
      const serialEntry = item.summary.find((s) => s.startsWith('Serial: '))
      if (!serialEntry) continue
      const serial = serialEntry.slice('Serial: '.length).trim()
      const planId = item.productId.slice('pearcare-'.length)
      if (serial && !careBySerial.has(serial)) {
        careBySerial.set(serial, {
          plan: item.name.split(' for ')[0],
          years: CARE_YEARS[planId] ?? 2,
          purchasedAt: o.createdAt.toISOString(),
        })
      }
    }
  }

  const devices: Array<AccountDevice> = []
  for (const o of rows) {
    o.items.forEach((item, li) => {
      if (item.productId.startsWith('pearcare-')) return
      const product = getBuyProduct(item.productId)
      if (!product || product.kind === 'accessory') {
        if (item.productId !== 'pro-display') return
      }
      // PearCare lines bundled with a hardware order are stored right after the device they cover
      const next = o.items[li + 1]
      const bundledPlanId = next?.productId.startsWith('pearcare-') ? next.productId.slice('pearcare-'.length) : undefined
      const supportsCellular = isCellularSupportedDevice(item.productId)
      for (let u = 0; u < item.quantity; u++) {
        const serial = serialFor(o.id, li, u)
        const standaloneCare = careBySerial.get(serial)
        const cellularPlan = resolveDeviceCellularPlan(
          { productId: item.productId, summary: item.summary },
          planRecords.get(serial),
        )
        devices.push({
          serial,
          productId: item.productId,
          name: item.name,
          kind: product?.kind ?? 'accessory',
          summary: item.summary,
          image: item.image,
          orderId: o.id,
          orderedAt: o.createdAt.toISOString(),
          deliveryMethod: o.deliveryMethod,
          care: bundledPlanId
            ? { plan: next!.name.split(' for ')[0], years: CARE_YEARS[bundledPlanId] ?? 2 }
            : standaloneCare
              ? { plan: standaloneCare.plan, years: standaloneCare.years }
              : undefined,
          supportsCellular,
          cellularPlan,
        })
      }
    })
  }
  return devices
}

export async function getAccountUserDevices(user: AccountUser): Promise<Array<AccountDevice>> {
  const rows = await loadOrders(user)
  return buildDevicesFromOrders(user, rows)
}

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
    const devices = await buildDevicesFromOrders(context.user, rows)
    const subscriptions = await getAccountSubscriptions()
    return { user: context.user, orders, devices, subscriptions }
  })
