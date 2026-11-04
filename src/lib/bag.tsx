import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getBuyProduct, pearCarePrice, priceFor, type PearCareId, type Selection } from '@/data/catalog'

export interface BagLine {
  /** Unique per product + options + PearCare combo */
  key: string
  productId: string
  selection: Selection
  care?: PearCareId
  quantity: number
}

interface BagState {
  lines: Array<BagLine>
  count: number
  subtotal: number
  ready: boolean
  add: (line: Omit<BagLine, 'key' | 'quantity'>, quantity?: number) => void
  setQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const STORAGE_KEY = 'pear-bag'
const BagContext = createContext<BagState | null>(null)

const keyFor = (l: Omit<BagLine, 'key' | 'quantity'>) =>
  [l.productId, ...Object.entries(l.selection).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`), l.care ?? ''].join('|')

/** Price of one unit including PearCare, in cents. */
export function linePrice(line: Pick<BagLine, 'productId' | 'selection' | 'care'>): number {
  const p = getBuyProduct(line.productId)
  if (!p) return 0
  return priceFor(p, line.selection) + pearCarePrice(line.care)
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Array<BagLine>>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Array<BagLine>
        setLines(parsed.filter((l) => getBuyProduct(l.productId)))
      }
    } catch {
      /* ignore corrupt bag */
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines, ready])

  const add = useCallback<BagState['add']>((line, quantity = 1) => {
    const key = keyFor(line)
    setLines((ls) => {
      const found = ls.find((l) => l.key === key)
      if (found) return ls.map((l) => (l.key === key ? { ...l, quantity: Math.min(10, l.quantity + quantity) } : l))
      return [...ls, { ...line, key, quantity }]
    })
  }, [])

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(10, quantity)) } : l)))
  }, [])

  const remove = useCallback((key: string) => setLines((ls) => ls.filter((l) => l.key !== key)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<BagState>(
    () => ({
      lines,
      ready,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + linePrice(l) * l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [lines, ready, add, setQuantity, remove, clear],
  )

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag must be used inside <BagProvider>')
  return ctx
}
