import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getUser, handleAuthCallback, onAuthChange, type CallbackResult, type User } from '@netlify/identity'

type IdentityState = { user: User | null; ready: boolean; callback: CallbackResult | null; clearCallback: () => void }

const IdentityContext = createContext<IdentityState | null>(null)

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [callback, setCallback] = useState<CallbackResult | null>(null)

  useEffect(() => {
    let active = true
    const unsubscribe = onAuthChange((_event, u) => {
      if (active) setUser(u)
    })
    ;(async () => {
      try {
        const params = new URLSearchParams(window.location.hash.slice(1))
        const has = ['confirmation_token', 'recovery_token', 'invite_token', 'email_change_token', 'access_token'].some((n) => params.has(n))
        const cb = has ? await handleAuthCallback() : null
        const u = await getUser()
        if (!active) return
        setCallback(cb)
        setUser(u)
      } catch {
        /* Identity unavailable (e.g. plain vite dev) — behave as signed out */
      } finally {
        if (active) setReady(true)
      }
    })()
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return <IdentityContext.Provider value={{ user, ready, callback, clearCallback: () => setCallback(null) }}>{children}</IdentityContext.Provider>
}

export function useIdentity() {
  const ctx = useContext(IdentityContext)
  if (!ctx) throw new Error('IdentityProvider is required')
  return ctx
}
