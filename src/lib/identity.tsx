import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getAccountUser, type AccountUser } from './account'

type IdentityState = {
  user: AccountUser | null
  ready: boolean
  setUser: (user: AccountUser | null) => void
  refreshUser: () => Promise<AccountUser | null>
}

const IdentityContext = createContext<IdentityState | null>(null)

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null)
  const [ready, setReady] = useState(false)

  const refreshUser = useCallback(async () => {
    try {
      const u = await getAccountUser()
      setUser(u)
      return u
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const u = await getAccountUser()
        if (active) setUser(u)
      } catch {
        /* Behave as signed out if server check is unavailable */
      } finally {
        if (active) setReady(true)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <IdentityContext.Provider value={{ user, ready, setUser, refreshUser }}>
      {children}
    </IdentityContext.Provider>
  )
}

export function useIdentity() {
  const ctx = useContext(IdentityContext)
  if (!ctx) throw new Error('IdentityProvider is required')
  return ctx
}
