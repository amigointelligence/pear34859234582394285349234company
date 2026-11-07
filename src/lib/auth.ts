import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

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

const DEV_DATA_DIR = path.resolve(process.cwd(), '.dev_data')
const DEV_USERS_FILE = path.join(DEV_DATA_DIR, 'users.json')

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
    return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(hash, 'hex'))
  } catch {
    return false
  }
}

const JWT_SECRET = process.env.AUTH_SECRET || 'lumen-pear-development-secret-key-2026'

export function createSessionToken(userId: string): string {
  const payload = {
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 86400, // 7 days
  }
  const head = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${head}.${body}`).digest('base64url')
  return `${head}.${body}.${sig}`
}

export function verifySessionToken(token: string): { sub: string } | null {
  try {
    const cleanToken = token.trim().replace(/^"|"$/g, '')
    const [head, body, sig] = cleanToken.split('.')
    if (!head || !body || !sig) return null
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${head}.${body}`).digest('base64url')
    if (sig !== expectedSig) return null
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'))
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

function loadUsers(): Map<string, UserAccount> {
  const map = new Map<string, UserAccount>()

  // Always seed demo user
  const demoUser: UserAccount = {
    id: 'usr_demo',
    email: 'lucasmack0920@gmail.com',
    passwordHash: hashPassword('Pear1234!'),
    name: 'Lucas Mack',
    firstName: 'Lucas',
    lastName: 'Mack',
    confirmedAt: new Date('2026-11-01T10:00:00Z'),
    createdAt: new Date('2026-11-01T10:00:00Z'),
    updatedAt: new Date('2026-11-01T10:00:00Z'),
  }
  map.set(demoUser.email.toLowerCase(), demoUser)

  try {
    if (fs.existsSync(DEV_USERS_FILE)) {
      const data = JSON.parse(fs.readFileSync(DEV_USERS_FILE, 'utf-8'))
      if (Array.isArray(data)) {
        for (const u of data) {
          map.set(u.email.toLowerCase(), {
            ...u,
            confirmedAt: new Date(u.confirmedAt),
            createdAt: new Date(u.createdAt),
            updatedAt: new Date(u.updatedAt),
          })
        }
      }
    }
  } catch (e) {
    console.warn('[auth] Could not read dev users file:', e)
  }
  return map
}

function persistUsers(map: Map<string, UserAccount>) {
  try {
    if (!fs.existsSync(DEV_DATA_DIR)) {
      fs.mkdirSync(DEV_DATA_DIR, { recursive: true })
    }
    const arr = Array.from(map.values())
    fs.writeFileSync(DEV_USERS_FILE, JSON.stringify(arr, null, 2), 'utf-8')
  } catch (e) {
    console.warn('[auth] Could not persist dev users file:', e)
  }
}

export async function findUserByEmail(email: string): Promise<UserAccount | null> {
  const users = loadUsers()
  const normalized = email.trim().toLowerCase()
  return users.get(normalized) ?? null
}

export async function findUserById(id: string): Promise<UserAccount | null> {
  const users = loadUsers()
  for (const user of users.values()) {
    if (user.id === id) return user
  }
  return null
}

export async function createUser(data: {
  email: string
  password: string
  firstName?: string
  lastName?: string
  fullName?: string
}): Promise<{ user: UserAccount; token: string }> {
  const users = loadUsers()
  const normalizedEmail = data.email.trim().toLowerCase()
  if (users.has(normalizedEmail)) {
    throw new Error('A Pear Account already exists for this email. Try signing in.')
  }
  if (data.password.length < 8) {
    throw new Error('Your password must be at least 8 characters.')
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

  users.set(normalizedEmail, newUser)
  persistUsers(users)
  const token = createSessionToken(id)
  return { user: newUser, token }
}

export async function authenticateUser(email: string, password: string): Promise<{ user: UserAccount; token: string }> {
  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Your Pear Account email or password was incorrect.')
  }
  const token = createSessionToken(user.id)
  return { user, token }
}

export async function updateUserName(userId: string, newName: string): Promise<UserAccount> {
  const users = loadUsers()
  let targetUser: UserAccount | null = null
  for (const user of users.values()) {
    if (user.id === userId) {
      targetUser = user
      break
    }
  }
  if (!targetUser) throw new Error('User not found.')
  targetUser.name = newName.trim()
  targetUser.updatedAt = new Date()
  users.set(targetUser.email.toLowerCase(), targetUser)
  persistUsers(users)
  return targetUser
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<UserAccount> {
  if (newPassword.length < 8) throw new Error('Use at least 8 characters.')
  const users = loadUsers()
  let targetUser: UserAccount | null = null
  for (const user of users.values()) {
    if (user.id === userId) {
      targetUser = user
      break
    }
  }
  if (!targetUser) throw new Error('User not found.')
  targetUser.passwordHash = hashPassword(newPassword)
  targetUser.updatedAt = new Date()
  users.set(targetUser.email.toLowerCase(), targetUser)
  persistUsers(users)
  return targetUser
}

// Convert user to Netlify GoTrue / Identity JSON representation
export function toGoTrueUser(user: UserAccount, token?: string) {
  return {
    id: user.id,
    aud: '',
    role: '',
    email: user.email,
    confirmed_at: user.confirmedAt.toISOString(),
    created_at: user.createdAt.toISOString(),
    updated_at: user.updatedAt.toISOString(),
    app_metadata: { provider: 'email' },
    user_metadata: {
      full_name: user.name,
      first_name: user.firstName,
      last_name: user.lastName,
      ftu_acknowledged: true,
    },
    ...(token
      ? {
          token: {
            access_token: token,
            token_type: 'bearer',
            expires_in: 7 * 86400,
            refresh_token: token,
          },
        }
      : {}),
  }
}

// Helper to parse request body in Node HTTP server / Vite middleware
export async function parseRequestBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      const contentType = req.headers['content-type'] || ''
      if (contentType.includes('application/json')) {
        try {
          resolve(JSON.parse(raw))
        } catch {
          resolve({})
        }
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(raw)
        const obj: Record<string, string> = {}
        params.forEach((v, k) => {
          obj[k] = v
        })
        resolve(obj)
      } else {
        resolve(raw)
      }
    })
  })
}

export function extractToken(req: IncomingMessage): string | null {
  const auth = req.headers['authorization']
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim()
  const cookies = req.headers['cookie'] || ''
  const match = cookies.match(/(?:^|;\s*)nf_jwt=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}


// HTTP handler for /.netlify/identity endpoints
export async function handleIdentityApi(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = req.url || ''
  if (!url.startsWith('/.netlify/identity')) return false

  const target = `https://pearcompany.netlify.app${url}`
  
  const headers: Record<string, string> = {}
  for (const [key, value] of Object.entries(req.headers)) {
    if (key.toLowerCase() !== 'host' && typeof value === 'string') {
      headers[key] = value
    }
  }

  const options: RequestInit = {
    method: req.method,
    headers,
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    options.body = await new Promise((resolve) => {
      const chunks: Buffer[] = []
      req.on('data', (chunk) => chunks.push(chunk))
      req.on('end', () => resolve(Buffer.concat(chunks)))
    })
  }

  const response = await fetch(target, options)
  
  res.writeHead(response.status, Object.fromEntries(response.headers.entries()))
  const buffer = await response.arrayBuffer()
  res.end(Buffer.from(buffer))
  
  return true
}
