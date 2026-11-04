import { deliveryMethods } from '@/data/catalog'

/**
 * Pear orders are fictional, so their shipping progresses on a clock:
 * processed right away, shipped 10 minutes after the order is placed,
 * out for delivery on the estimated delivery day and delivered that afternoon.
 */

export type StageId = 'placed' | 'processing' | 'shipped' | 'out' | 'delivered'

export interface Stage {
  id: StageId
  label: string
  detail: string
  at: Date
  done: boolean
}

function addBusinessDays(from: Date, days: number) {
  const d = new Date(from)
  let left = days
  while (left > 0) {
    d.setDate(d.getDate() + 1)
    const wd = d.getDay()
    if (wd !== 0 && wd !== 6) left--
  }
  return d
}

export function deliveryDate(createdAt: Date, method: string) {
  const days = deliveryMethods.find((m) => m.id === method)?.days ?? 5
  const d = addBusinessDays(createdAt, days)
  d.setHours(14, 0, 0, 0)
  return d
}

export function trackingNumber(orderId: string) {
  return `1PR${orderId.slice(1).split('').reverse().join('')}`
}

export function stagesFor(createdAtIso: string, method: string, now = new Date()): Array<Stage> {
  const placed = new Date(createdAtIso)
  const delivered = deliveryDate(placed, method)
  const out = new Date(delivered)
  out.setHours(8, 0, 0, 0)
  const shipped = new Date(placed.getTime() + 10 * 60 * 1000)
  const list: Array<Omit<Stage, 'done'>> = [
    { id: 'placed', label: 'Order Placed', detail: 'We received your order.', at: placed },
    { id: 'processing', label: 'Processing', detail: 'Your items are being prepared at the Pear fulfillment centre.', at: placed },
    { id: 'shipped', label: 'Shipped', detail: 'Your order is on its way.', at: shipped },
    { id: 'out', label: 'Out for Delivery', detail: 'Your package is with the delivery driver.', at: out },
    { id: 'delivered', label: 'Delivered', detail: 'Your package was delivered.', at: delivered },
  ]
  return list.map((s) => ({ ...s, done: now >= s.at }))
}

export function currentStage(stages: Array<Stage>) {
  return [...stages].reverse().find((s) => s.done) ?? stages[0]
}

export const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
export const fmtDateTime = (d: Date) =>
  d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
