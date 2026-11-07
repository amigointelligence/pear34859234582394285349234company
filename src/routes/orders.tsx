import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { findOrder } from '@/lib/orders'

export const Route = createFileRoute('/orders')({
  head: () => ({ meta: [{ title: 'Order Status - Pear' }] }),
  component: Orders,
})

function Orders() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const id = String(f.get('id') ?? '').trim().toUpperCase()
    const email = String(f.get('email') ?? '').trim()
    if (!/^P\d{10}$/.test(id)) {
      setError('Order numbers start with P followed by 10 digits, like P0123456789.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const found = await findOrder({ data: { id, email } }).catch(() => null)
      if (found) {
        navigate({ to: '/order/$orderId', params: { orderId: found.id } })
        return
      }
      if (typeof window !== 'undefined') {
        const local = JSON.parse(localStorage.getItem('lumen-orders') || '[]')
        const localFound = local.find((o: any) => o.id === id && o.email?.toLowerCase() === email.toLowerCase())
        if (localFound) {
          navigate({ to: '/order/$orderId', params: { orderId: localFound.id } })
          return
        }
      }
      setError('We couldn’t find an order with that number and email.')
    } catch {
      setError('We couldn’t look up your order. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[560px] px-6 pt-20 pb-32 text-center">
      <h1 className="text-[40px] font-semibold tracking-tight md:text-[48px]">Order Status</h1>
      <p className="mt-3 text-[17px] text-[#6e6e73]">Track your delivery with your order number and the email you used at checkout.</p>
      <form onSubmit={submit} className="mt-10 space-y-3 text-left">
        <input name="id" required placeholder="Order number" aria-label="Order number" className="h-14 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] uppercase outline-none placeholder:normal-case focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]" />
        <input name="email" type="email" required placeholder="Email address" aria-label="Email address" className="h-14 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]" />
        {error && <p role="alert" className="text-[14px] text-[#e30000]">{error}</p>}
        <button disabled={busy} className="mt-2 w-full rounded-[12px] bg-[#0071e3] py-3.5 text-[17px] text-white hover:bg-[#0077ed] disabled:opacity-60">
          {busy ? 'Looking up…' : 'Check Status'}
        </button>
      </form>
    </div>
  )
}
