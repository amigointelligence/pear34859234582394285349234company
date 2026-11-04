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

function extractToken(req: IncomingMessage): string | null {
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

  const path = url.replace('/.netlify/identity', '').split('?')[0] || '/'
  const method = req.method?.toUpperCase() || 'GET'

  const sendJson = (status: number, data: any, setCookieToken?: string, clearCookie = false) => {
    const headers: Record<string, string | string[]> = {
      'Content-Type': 'application/json',
      'Vary': 'Origin',
    }
    if (setCookieToken) {
      headers['Set-Cookie'] = [
        `nf_jwt=${encodeURIComponent(setCookieToken)}; Path=/; SameSite=Lax`,
        `nf_refresh_token=${encodeURIComponent(setCookieToken)}; Path=/; SameSite=Lax`,
      ]
    } else if (clearCookie) {
      headers['Set-Cookie'] = [
        `nf_jwt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`,
        `nf_refresh_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`,
      ]
    }
    res.writeHead(status, headers)
    res.end(JSON.stringify(data))
  }

  try {
    // 1. Settings
    if (path === '/settings' && method === 'GET') {
      sendJson(200, {
        autoconfirm: true,
        disable_signup: false,
        external: { google: false, github: false },
      })
      return true
    }

    // 2. Signup
    if (path === '/signup' && method === 'POST') {
      const body = await parseRequestBody(req)
      const email = String(body.email || '').trim()
      const password = String(body.password || '')
      const data = body.data || {}

      if (!email || !password) {
        sendJson(400, { code: 400, msg: 'Email and password are required.' })
        return true
      }

      try {
        const { user, token } = await createUser({
          email,
          password,
          firstName: data.first_name,
          lastName: data.last_name,
          fullName: data.full_name,
        })
        sendJson(200, toGoTrueUser(user, token), token)
      } catch (err: any) {
        sendJson(400, { code: 400, msg: err.message || 'Signup failed' })
      }
      return true
    }

    // 3. Login / Token
    if (path === '/token' && method === 'POST') {
      const body = await parseRequestBody(req)
      const username = String(body.username || body.email || '').trim()
      const password = String(body.password || '')

      try {
        const { user, token } = await authenticateUser(username, password)
        sendJson(200, {
          access_token: token,
          token_type: 'bearer',
          expires_in: 7 * 86400,
          refresh_token: token,
          user: toGoTrueUser(user),
        }, token)
      } catch (err: any) {
        sendJson(400, {
          error: 'invalid_grant',
          error_description: err.message || 'Invalid email or password.',
        })
      }
      return true
    }

    // 4. Current User (GET) or Update User (PUT)
    if (path === '/user') {
      const token = extractToken(req)
      if (!token) {
        sendJson(401, { code: 401, msg: 'Unauthorized' })
        return true
      }
      const claims = verifySessionToken(token)
      if (!claims) {
        sendJson(401, { code: 401, msg: 'Invalid or expired token' }, undefined, true)
        return true
      }
      const user = await findUserById(claims.sub)
      if (!user) {
        sendJson(401, { code: 401, msg: 'User not found' }, undefined, true)
        return true
      }

      if (method === 'GET') {
        sendJson(200, toGoTrueUser(user))
        return true
      }

      if (method === 'PUT') {
        const body = await parseRequestBody(req)
        if (body.data?.full_name) {
          await updateUserName(user.id, body.data.full_name)
        }
        if (body.password) {
          await updateUserPassword(user.id, body.password)
        }
        const updated = await findUserById(user.id)
        sendJson(200, toGoTrueUser(updated || user))
        return true
      }
    }

    // 5. Logout
    if (path === '/logout' && method === 'POST') {
      sendJson(200, {}, undefined, true)
      return true
    }

    // 6. Password recovery
    if (path === '/recover' && method === 'POST') {
      sendJson(200, {})
      return true
    }

    // Fallback for any other identity route
    sendJson(404, { code: 404, msg: 'Not found' })
    return true
  } catch (err: any) {
    sendJson(500, { code: 500, msg: err?.message || 'Internal server error' })
    return true
  }
}
