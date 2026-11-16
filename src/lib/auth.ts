import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export interface UserAccount {
  id: string
  email: string
  passwordHash: string
  name: string
  firstName: string
  lastName: string
  confirmedAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface SessionClaims {
  sub: string
  email: string
  name: string
  firstName: string
  lastName: string
  iat: number
  exp: number
}

export const SESSION_COOKIE = 'pear_session'
export const LEGACY_SESSION_COOKIE = 'nf_jwt'

function resolveDataDir(): string {
  // Vercel serverless filesystems are read-only outside /tmp
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'pear-dev-data')
  }
  return path.resolve(process.cwd(), '.dev_data')
}

const DEV_DATA_DIR = resolveDataDir()
const DEV_USERS_FILE = path.join(DEV_DATA_DIR, 'users.json')

const DEMO_EMAIL = 'lucasmack0920@gmail.com'
const DEMO_USER_ID = 'usr_demo'

// Helper to hash password with PBKDF2 and random 16-byte salt
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

// Timing-safe password verification
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, key] = storedHash.split(':')
    if (!salt || !key) return false
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
    const keyBuf = Buffer.from(key, 'hex')
    const hashBuf = Buffer.from(hash, 'hex')
    if (keyBuf.length !== hashBuf.length) return false
    return crypto.timingSafeEqual(keyBuf, hashBuf)
  } catch {
    return false
  }
}

const JWT_SECRET =
  process.env.AUTH_SECRET ||
  process.env.SESSION_SECRET ||
  'lumen-pear-development-secret-key-2026'

export function createSessionToken(user: Pick<UserAccount, 'id' | 'email' | 'name' | 'firstName' | 'lastName'>): string {
  const now = Math.floor(Date.now() / 1000)
  const payload: SessionClaims = {
    sub: user.id,
    email: user.email,
    name: user.name,
    firstName: user.firstName,
    lastName: user.lastName,
    iat: now,
    exp: now + 7 * 86400, // 7 days
  }
  const head = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${head}.${body}`).digest('base64url')
  return `${head}.${body}.${sig}`
}

export function verifySessionToken(token: string): SessionClaims | null {
  try {
    const cleanToken = token.trim().replace(/^"|"$/g, '')
    const [head, body, sig] = cleanToken.split('.')
    if (!head || !body || !sig) return null
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${head}.${body}`).digest('base64url')
    const sigBuf = Buffer.from(sig)
    const expBuf = Buffer.from(expectedSig)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as SessionClaims
    if (!payload?.sub) return null
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

// In-memory fallback map (warm serverless instances & local fallback)
let memoryUsers: Map<string, UserAccount> | null = null

function createDemoUser(): UserAccount {
  const now = new Date('2026-11-01T10:00:00Z')
  return {
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    passwordHash: hashPassword('Pear1234!'),
    name: 'Lucas Mack',
    firstName: 'Lucas',
    lastName: 'Mack',
    confirmedAt: now,
    createdAt: now,
    updatedAt: now,
  }
}

function loadFallbackUsers(): Map<string, UserAccount> {
  if (!memoryUsers) {
    memoryUsers = new Map<string, UserAccount>()
    const demo = createDemoUser()
    memoryUsers.set(demo.email, demo)
  }

  try {
    if (fs.existsSync(DEV_USERS_FILE)) {
      const data = JSON.parse(fs.readFileSync(DEV_USERS_FILE, 'utf-8'))
      if (Array.isArray(data)) {
        for (const u of data) {
          if (u?.email) {
            memoryUsers.set(String(u.email).toLowerCase(), {
              ...u,
              firstName: u.firstName || '',
              lastName: u.lastName || '',
              confirmedAt: new Date(u.confirmedAt || Date.now()),
              createdAt: new Date(u.createdAt || Date.now()),
              updatedAt: new Date(u.updatedAt || Date.now()),
            })
          }
        }
      }
    }
  } catch {
    // Ignore read errors in read-only environments
  }
  return memoryUsers
}

function persistFallbackUsers(map: Map<string, UserAccount>) {
  memoryUsers = map
  try {
    if (!fs.existsSync(DEV_DATA_DIR)) {
      fs.mkdirSync(DEV_DATA_DIR, { recursive: true })
    }
    const arr = Array.from(map.values())
    fs.writeFileSync(DEV_USERS_FILE, JSON.stringify(arr, null, 2), 'utf-8')
  } catch {
    // Ignore write errors in read-only environments
  }
}

function rowToAccount(row: any): UserAccount {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
    name: row.name,
    firstName: row.firstName ?? '',
    lastName: row.lastName ?? '',
    confirmedAt: row.confirmedAt ? new Date(row.confirmedAt) : new Date(row.createdAt),
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

async function getReadyDb() {
  const { hasDatabase, ensureDbSchema, db } = await import('../../db/index')
  if (!hasDatabase) return null
  const ok = await ensureDbSchema()
  if (!ok) return null
  return db
}

async function ensureDemoUserInDb(db: any) {
  const { users } = await import('../../db/schema')
  const { eq } = await import('drizzle-orm')
  const existing = await db.select().from(users).where(eq(users.email, DEMO_EMAIL)).limit(1)
  if (existing.length === 0) {
    const demo = createDemoUser()
    await db
      .insert(users)
      .values({
        id: demo.id,
        email: demo.email,
        passwordHash: demo.passwordHash,
        name: demo.name,
        firstName: demo.firstName,
        lastName: demo.lastName,
        confirmedAt: demo.confirmedAt,
        createdAt: demo.createdAt,
        updatedAt: demo.updatedAt,
      })
      .onConflictDoNothing()
  }
}

export async function findUserByEmail(email: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase()
  const db = await getReadyDb()
  if (db) {
    try {
      const { users } = await import('../../db/schema')
      const { eq } = await import('drizzle-orm')
      if (normalized === DEMO_EMAIL) await ensureDemoUserInDb(db)
      const [row] = await db.select().from(users).where(eq(users.email, normalized)).limit(1)
      return row ? rowToAccount(row) : null
    } catch (err) {
      console.warn('[auth] DB findUserByEmail failed, using fallback:', err)
    }
  }
  const map = loadFallbackUsers()
  return map.get(normalized) ?? null
}

export async function findUserById(id: string): Promise<UserAccount | null> {
  const db = await getReadyDb()
  if (db) {
    try {
      const { users } = await import('../../db/schema')
      const { eq } = await import('drizzle-orm')
      if (id === DEMO_USER_ID) await ensureDemoUserInDb(db)
      const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1)
      return row ? rowToAccount(row) : null
    } catch (err) {
      console.warn('[auth] DB findUserById failed, using fallback:', err)
    }
  }
  const map = loadFallbackUsers()
  for (const user of map.values()) {
    if (user.id === id) return user
  }
  return null
}

export class AuthActionError extends Error {
  code: 'INVALID_CREDENTIALS' | 'EMAIL_EXISTS' | 'VALIDATION' | 'NOT_FOUND'
  constructor(code: AuthActionError['code'], message: string) {
    super(message)
    this.code = code
  }
}

export async function createUser(data: {
  email: string
  password: string
  firstName?: string
  lastName?: string
  fullName?: string
}): Promise<{ user: UserAccount; token: string }> {
  const normalizedEmail = data.email.trim().toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new AuthActionError('VALIDATION', 'Enter a valid email address.')
  }
  if (data.password.length < 8) {
    throw new AuthActionError('VALIDATION', 'Your password must be at least 8 characters.')
  }

  const existing = await findUserByEmail(normalizedEmail)
  if (existing) {
    throw new AuthActionError('EMAIL_EXISTS', 'A Pear Account already exists for this email. Try signing in.')
  }

  const id = 'usr_' + crypto.randomBytes(8).toString('hex')
  const firstName = data.firstName?.trim() || ''
  const lastName = data.lastName?.trim() || ''
  const name = (data.fullName || `${firstName} ${lastName}` || normalizedEmail.split('@')[0]).trim()
  const now = new Date()

  const newUser: UserAccount = {
    id,
    email: normalizedEmail,
    passwordHash: hashPassword(data.password),
    name,
    firstName,
    lastName,
    confirmedAt: now,
    createdAt: now,
    updatedAt: now,
  }

  const db = await getReadyDb()
  if (db) {
    try {
      const { users } = await import('../../db/schema')
      await db.insert(users).values({
        id: newUser.id,
        email: newUser.email,
        passwordHash: newUser.passwordHash,
        name: newUser.name,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        confirmedAt: newUser.confirmedAt,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      })
      const token = createSessionToken(newUser)
      return { user: newUser, token }
    } catch (err) {
      console.warn('[auth] DB createUser failed, using fallback:', err)
    }
  }

  const map = loadFallbackUsers()
  map.set(normalizedEmail, newUser)
  persistFallbackUsers(map)
  const token = createSessionToken(newUser)
  return { user: newUser, token }
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<{ user: UserAccount; token: string }> {
  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AuthActionError('INVALID_CREDENTIALS', 'Your Pear Account email or password was incorrect.')
  }
  const token = createSessionToken(user)
  return { user, token }
}

export async function updateUserName(
  userId: string,
  newName: string,
  fallbackClaims?: SessionClaims,
): Promise<{ user: UserAccount; token: string }> {
  const trimmed = newName.trim()
  if (!trimmed) throw new AuthActionError('VALIDATION', 'Enter a valid name.')
  const parts = trimmed.split(/\s+/)
  const firstName = parts[0] || ''
  const lastName = parts.slice(1).join(' ')
  const now = new Date()

  const db = await getReadyDb()
  if (db) {
    try {
      const { users } = await import('../../db/schema')
      const { eq } = await import('drizzle-orm')
      const [updated] = await db
        .update(users)
        .set({ name: trimmed, firstName, lastName, updatedAt: now })
        .where(eq(users.id, userId))
        .returning()
      if (updated) {
        const account = rowToAccount(updated)
        return { user: account, token: createSessionToken(account) }
      }
    } catch (err) {
      console.warn('[auth] DB updateUserName failed, using fallback:', err)
    }
  }

  const map = loadFallbackUsers()
  let targetUser: UserAccount | null = null
  for (const user of map.values()) {
    if (user.id === userId) {
      targetUser = user
      break
    }
  }
  if (!targetUser && fallbackClaims?.email) {
    // Rehydrate user in warm serverless instance from verified JWT claims
    targetUser = {
      id: userId,
      email: fallbackClaims.email,
      passwordHash: '',
      name: trimmed,
      firstName,
      lastName,
      confirmedAt: now,
      createdAt: now,
      updatedAt: now,
    }
  }
  if (!targetUser) throw new AuthActionError('NOT_FOUND', 'User not found.')

  targetUser.name = trimmed
  targetUser.firstName = firstName
  targetUser.lastName = lastName
  targetUser.updatedAt = now
  map.set(targetUser.email.toLowerCase(), targetUser)
  persistFallbackUsers(map)
  return { user: targetUser, token: createSessionToken(targetUser) }
}

export async function updateUserPassword(
  userId: string,
  newPassword: string,
  fallbackClaims?: SessionClaims,
): Promise<UserAccount> {
  if (newPassword.length < 8) {
    throw new AuthActionError('VALIDATION', 'Use at least 8 characters.')
  }
  const passwordHash = hashPassword(newPassword)
  const now = new Date()

  const db = await getReadyDb()
  if (db) {
    try {
      const { users } = await import('../../db/schema')
      const { eq } = await import('drizzle-orm')
      const [updated] = await db
        .update(users)
        .set({ passwordHash, updatedAt: now })
        .where(eq(users.id, userId))
        .returning()
      if (updated) return rowToAccount(updated)
    } catch (err) {
      console.warn('[auth] DB updateUserPassword failed, using fallback:', err)
    }
  }

  const map = loadFallbackUsers()
  let targetUser: UserAccount | null = null
  for (const user of map.values()) {
    if (user.id === userId) {
      targetUser = user
      break
    }
  }
  if (!targetUser && fallbackClaims?.email) {
    targetUser = {
      id: userId,
      email: fallbackClaims.email,
      passwordHash,
      name: fallbackClaims.name || fallbackClaims.email.split('@')[0],
      firstName: fallbackClaims.firstName || '',
      lastName: fallbackClaims.lastName || '',
      confirmedAt: now,
      createdAt: now,
      updatedAt: now,
    }
  }
  if (!targetUser) throw new AuthActionError('NOT_FOUND', 'User not found.')

  targetUser.passwordHash = passwordHash
  targetUser.updatedAt = now
  map.set(targetUser.email.toLowerCase(), targetUser)
  persistFallbackUsers(map)
  return targetUser
}
