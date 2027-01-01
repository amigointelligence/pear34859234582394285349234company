import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { CreditCard, Gift, Lock, Smartphone } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { deliveryMethods, displayName, getBuyProduct, imageFilterFor, imageFor, optionSummary, pearCarePlans, preorderInfo, shippingCountries, usd, type CountryId, type DeliveryId } from '@/data/catalog'
import { linePrice, useBag } from '@/lib/bag'
import { cdn } from '@/lib/img'
import { buildLines, newOrderId, placeOrder } from '@/lib/orders'
import { useIdentity } from '@/lib/identity'
import { FtuNotice } from '@/components/FtuNotice'
import { deliveryDate, fmtDate } from '@/lib/orderStatus'

export const Route = createFileRoute('/checkout')({
  head: () => ({ meta: [{ title: 'Checkout - Pear' }, { name: 'robots', content: 'noindex' }] }),
  component: Checkout,
})

type Payment = 'pearpay' | 'card' | 'giftcard'

const payments: Array<{ id: Payment; label: string; detail: string; icon: typeof CreditCard }> = [
  { id: 'pearpay', label: 'PearPay', detail: 'Pay with just the tap of your PearPhone.', icon: Smartphone },
  { id: 'card', label: 'Credit or Debit Card', detail: 'Pay with a card saved in Wallet.', icon: CreditCard },
  { id: 'giftcard', label: 'Pear Gift Card', detail: 'Use a Pear Gift Card balance.', icon: Gift },
]

function Checkout() {
  const { lines, subtotal, ready, clear } = useBag()
  const { user } = useIdentity()
  const navigate = useNavigate()
  const [delivery, setDelivery] = useState<DeliveryId>('standard')
  const [country, setCountry] = useState<CountryId>('US')
  const [payment, setPayment] = useState<Payment>('pearpay')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const method = deliveryMethods.find((d) => d.id === delivery)!
  const total = subtotal + method.price
  const c = shippingCountries.find((x) => x.id === country)!
  const preorderDate = lines
    .map((l) => {
      const p = getBuyProduct(l.productId)
      return p ? preorderInfo(p, l.selection) : { isPreorder: false }
    })
    .find((info) => info.isPreorder)?.releaseDate
  const hasPreorder = lines.some((l) => {
    const p = getBuyProduct(l.productId)
    return p ? preorderInfo(p, l.selection).isPreorder : false
  })

  if (!ready) return <div className="min-h-[60vh]" />
  if (lines.length === 0) {
    return (
      <div className="px-6 pt-24 pb-32 text-center">
        <h1 className="text-[40px] font-semibold tracking-tight">Your bag is empty.</h1>
        <Link to="/store" className="mt-8 inline-block rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-[17px] text-white hover:bg-[#0077ed]">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    setBusy(true)
    setError(null)
    const orderData = {
      email: v('email'),
      shipping: {
        firstName: v('firstName'),
        lastName: v('lastName'),
        street: v('street'),
        apt: v('apt') || undefined,
        city: v('city'),
        region: v('region'),
        postalCode: v('postalCode'),
        country,
        phone: v('phone'),
      },
      deliveryMethod: delivery,
      paymentMethod: payment,
      lines: lines.map((l) => ({ productId: l.productId, selection: l.selection as Record<string, string>, care: l.care, quantity: l.quantity })),
    }

    let orderIdToNavigate: string | null = null

    try {
      const res = await placeOrder({ data: orderData })
      if (res?.id) {
        orderIdToNavigate = res.id
      }
    } catch (serverErr) {
      console.warn('Server order placement failed, applying client-side fallback:', serverErr)
      try {
        const items = buildLines(orderData.lines)
        const subtotalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
        const fallbackId = newOrderId()
        const orderRecord = {
          id: fallbackId,
          userId: user?.id ?? null,
          email: orderData.email,
          shipping: orderData.shipping,
          items,
          deliveryMethod: delivery,
          paymentMethod: payment,
          subtotal: subtotalAmount,
          shippingCost: method.price,
          total: subtotalAmount + method.price,
          createdAt: new Date().toISOString(),
        }
        const existing = JSON.parse(localStorage.getItem('lumen-orders') || '[]')
        existing.unshift(orderRecord)
        localStorage.setItem('lumen-orders', JSON.stringify(existing))
        orderIdToNavigate = fallbackId
      } catch (fallbackErr) {
        console.error('Fallback order placement error:', fallbackErr)
      }
    }

    if (orderIdToNavigate) {
      clear()
      navigate({ to: '/order/$orderId', params: { orderId: orderIdToNavigate }, search: { placed: true } })
    } else {
      setError('We couldn’t place your order. Check your details and try again.')
      setBusy(false)
    }
  }

  return (
    <div className="bg-white">
      <div className="border-b border-[#d2d2d7]">
        <div className="mx-auto flex h-[52px] max-w-[1180px] items-center justify-between px-5">
          <span className="text-[21px] font-semibold tracking-tight">Checkout</span>
          <span className="text-[14px]">
            Order Summary: <span className="font-semibold">{usd(total)}</span>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-5 pt-8">
        {user ? (
          <p className="text-[14px] text-[#1d1d1f]">
            Signed in as <span className="font-semibold">{user.email}</span>. This order will appear in your{' '}
            <Link to="/account" search={{ tab: 'orders' }} className="text-[#0066cc] hover:underline">Pear Account</Link>.
          </p>
        ) : (
          <div className="flex flex-col justify-between gap-3 rounded-[18px] bg-[#f5f5f7] p-5 sm:flex-row sm:items-center">
            <p className="text-[14px]">
              <span className="font-semibold">Sign in for faster checkout.</span> Orders and devices are saved to your Pear Account.
            </p>
            <Link to="/account/sign-in" search={{ redirect: '/checkout' }} className="shrink-0 rounded-full bg-[#0071e3] px-5 py-2 text-center text-[14px] text-white hover:bg-[#0077ed]">
              Sign In
            </Link>
          </div>
        )}
        <FtuNotice className="mt-4" />
      </div>

      <form onSubmit={submit} className="mx-auto grid max-w-[1180px] gap-12 px-5 pt-10 pb-24 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div className="space-y-14">
          <Section title="How would you like to get your order?">
            <div className="space-y-3">
              {deliveryMethods.map((d) => (
                <Choice key={d.id} name="delivery" checked={delivery === d.id} onChange={() => setDelivery(d.id)}>
                  <span className="flex items-start justify-between gap-4">
                    <span>
                      <span className="block text-[17px] font-semibold">{d.label}</span>
                      <span className="block text-[14px] text-[#6e6e73]">
                        {hasPreorder
                          ? `${d.detail}. Pre-order items ship starting ${preorderDate ?? 'release day'}.`
                          : `${d.detail}. Arrives by ${fmtDate(deliveryDate(new Date(), d.id))}.`}
                      </span>
                    </span>
                    <span className="shrink-0 text-[14px]">{d.price ? usd(d.price) : 'FREE'}</span>
                  </span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section title="Where should we send your order?" note="All new products are available in the USA, Canada and UK, with more countries coming later.">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="First Name" name="firstName" autoComplete="given-name" />
              <Field label="Last Name" name="lastName" autoComplete="family-name" />
              <Field label="Street Address" name="street" autoComplete="address-line1" className="sm:col-span-2" />
              <Field label="Apt, Suite, Building (optional)" name="apt" autoComplete="address-line2" required={false} className="sm:col-span-2" />
              <Field label="City" name="city" autoComplete="address-level2" />
              <Field label={c.region} name="region" autoComplete="address-level1" />
              <Field label={c.postal} name="postalCode" autoComplete="postal-code" />
              <label className="relative block">
                <span className="pointer-events-none absolute top-2 left-4 text-[12px] text-[#6e6e73]">Country/Region</span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value as CountryId)}
                  autoComplete="country"
                  className="h-14 w-full appearance-none rounded-[12px] border border-[#86868b] bg-white px-4 pt-4 text-[17px] outline-none focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]"
                >
                  {shippingCountries.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Section>

          <Section title="What’s your contact information?" note="We’ll email your receipt and delivery updates.">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Email Address" name="email" type="email" autoComplete="email" defaultValue={user?.email} key={user?.email ?? 'guest'} />
              <Field label="Phone Number" name="phone" type="tel" autoComplete="tel" />
            </div>
          </Section>

          <Section title="How do you want to pay?" note="Pear is part of the Fictional Tech Universe (FTU), so no payment details are needed and you’re never charged.">
            <div className="space-y-3">
              {payments.map(({ id, label, detail, icon: Icon }) => (
                <Choice key={id} name="payment" checked={payment === id} onChange={() => setPayment(id)}>
                  <span className="flex items-center gap-4">
                    <Icon className="h-6 w-6 shrink-0 text-[#1d1d1f]" />
                    <span>
                      <span className="block text-[17px] font-semibold">{label}</span>
                      <span className="block text-[14px] text-[#6e6e73]">{detail}</span>
                    </span>
                  </span>
                </Choice>
              ))}
            </div>
          </Section>

          <div className="border-t border-[#d2d2d7] pt-8">
            {error && (
              <p role="alert" className="mb-4 rounded-[12px] bg-[#fff2f4] px-4 py-3 text-[14px] text-[#e30000]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-[12px] bg-[#0071e3] px-8 py-4 text-[17px] text-white hover:bg-[#0077ed] disabled:opacity-60 sm:w-auto sm:min-w-[320px]"
            >
              {busy ? 'Placing your order…' : `Place Order · ${usd(total)}`}
            </button>
            <p className="mt-4 flex items-center gap-2 text-[12px] text-[#6e6e73]">
              <Lock className="h-3.5 w-3.5" /> FTU order: your information is only used to show your pretend order and its delivery.
            </p>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[64px] lg:self-start">
          <div className="rounded-[18px] bg-[#f5f5f7] p-6">
            <h2 className="text-[21px] font-semibold">Order Summary</h2>
            <ul className="mt-5 space-y-5">
              {lines.map((l) => {
                const p = getBuyProduct(l.productId)!
                return (
                  <li key={l.key} className="flex gap-4">
                    <img
                      src={cdn(imageFor(p, l.selection), 200)}
                      alt=""
                      style={imageFilterFor(p, l.selection) ? { filter: imageFilterFor(p, l.selection) } : undefined}
                      className="h-16 w-16 shrink-0 object-contain mix-blend-multiply"
                    />
                    <div className="min-w-0 flex-1 text-[14px]">
                      <p className="font-semibold">{displayName(p, l.selection)}</p>
                      <p className="text-[12px] text-[#6e6e73]">{optionSummary(p, l.selection).join(' · ')}</p>
                      {(() => {
                        const pre = preorderInfo(p, l.selection)
                        return pre.isPreorder ? (
                          <p className="mt-0.5 text-[12px] font-medium text-[#0066cc]">Pre-order · Ships starting {pre.releaseDate ?? 'soon'}</p>
                        ) : null
                      })()}
                      {l.care && (() => {
                        const plan = pearCarePlans.find((x) => x.id === l.care)
                        return <p className="text-[12px] text-[#6e6e73]">+ {plan ? `${plan.label} (${usd(plan.price)})` : 'PearCare'}</p>
                      })()}
                      <p className="mt-1 text-[12px] text-[#6e6e73]">Qty {l.quantity}</p>
                    </div>
                    <p className="text-[14px]">{usd(linePrice(l) * l.quantity)}</p>
                  </li>
                )
              })}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-[#d2d2d7] pt-5 text-[14px]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{usd(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>{method.price ? usd(method.price) : 'FREE'}</dd>
              </div>
              <div className="flex justify-between border-t border-[#d2d2d7] pt-3 text-[17px] font-semibold">
                <dt>Total</dt>
                <dd>{usd(total)}</dd>
              </div>
            </dl>
          </div>
          <Link to="/bag" className="mt-4 block text-center text-[14px] text-[#0066cc] hover:underline">
            Edit bag
          </Link>
        </aside>
      </form>
    </div>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[24px] leading-tight font-semibold md:text-[28px]">{title}</h2>
      {note && <p className="mt-2 text-[14px] text-[#6e6e73]">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Field({ label, className = '', required = true, ...rest }: { label: string; name: string; type?: string; autoComplete?: string; required?: boolean; className?: string; defaultValue?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <input
        {...rest}
        required={required}
        placeholder=" "
        className="peer h-14 w-full rounded-[12px] border border-[#86868b] bg-white px-4 pt-4 text-[17px] outline-none focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]"
      />
      <span className="pointer-events-none absolute top-2 left-4 text-[12px] text-[#6e6e73] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[17px] peer-focus:top-2 peer-focus:text-[12px]">
        {label}
      </span>
    </label>
  )
}

function Choice({ name, checked, onChange, children }: { name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label
      className={`block cursor-pointer rounded-[12px] border bg-white px-5 py-4 transition ${
        checked ? 'border-[#0071e3] shadow-[0_0_0_1px_#0071e3]' : 'border-[#d2d2d7] hover:border-[#86868b]'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  )
}
