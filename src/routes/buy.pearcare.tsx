import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Gift,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { z } from 'zod'
import { FtuNotice } from '@/components/FtuNotice'
import { pearCarePlans, usd, type PearCareId } from '@/data/catalog'
import { calculateAnnualDiscount, formatPriceCents, getService } from '@/data/subscriptions'
import { getAccountOverview, type AccountDevice } from '@/lib/account'
import { useIdentity } from '@/lib/identity'
import { cdn } from '@/lib/img'
import { fmtDate } from '@/lib/orderStatus'
import { placePearCareOrder } from '@/lib/orders'
import { subscribeServiceFn } from '@/lib/subscriptions'

const planIds = ['lite', 'extended', 'max', 'single', 'unlimited'] as const
type SelectedPlanId = (typeof planIds)[number]
type PaymentMethod = 'pearpay' | 'card' | 'giftcard'

const searchSchema = z.object({
  plan: z.enum(planIds).optional(),
  target: z.enum(['existing', 'new']).optional(),
  serial: z.string().optional(),
})

export const Route = createFileRoute('/buy/pearcare')({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: 'Buy PearCare - Pear' },
      {
        name: 'description',
        content: 'Choose a PearCare protection plan for an existing device on your Pear Account or a new Pear device.',
      },
    ],
  }),
  component: BuyPearCarePage,
})

function isOneTimePlan(id: SelectedPlanId): id is PearCareId {
  return id === 'lite' || id === 'extended' || id === 'max'
}

function BuyPearCarePage() {
  const search = Route.useSearch()
  const { user, ready: authReady } = useIdentity()
  const careService = getService('pearcare')

  const [target, setTarget] = useState<'existing' | 'new'>(search.target ?? (search.serial ? 'existing' : 'existing'))
  const [devices, setDevices] = useState<Array<AccountDevice>>([])
  const [devicesLoading, setDevicesLoading] = useState(false)
  const [devicesError, setDevicesError] = useState<string | null>(null)
  const [selectedSerial, setSelectedSerial] = useState<string>(search.serial ?? '')
  const [customDeviceName, setCustomDeviceName] = useState('')
  const [customSerial, setCustomSerial] = useState('')

  const [planId, setPlanId] = useState<SelectedPlanId>(search.plan ?? 'extended')
  const [billingTerm, setBillingTerm] = useState<'monthly' | 'annual'>('monthly')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pearpay')
  const [email, setEmail] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<
    | { kind: 'order'; id: string; planLabel: string; termLabel: string; priceLabel: string; deviceLabel: string }
    | { kind: 'subscription'; planLabel: string; termLabel: string; priceLabel: string; deviceLabel: string }
    | null
  >(null)

  useEffect(() => {
    if (user?.email && !email) setEmail(user.email)
  }, [user?.email])

  useEffect(() => {
    if (!authReady || !user) {
      setDevices([])
      setDevicesLoading(false)
      return
    }
    let cancelled = false
    setDevicesLoading(true)
    setDevicesError(null)
    getAccountOverview()
      .then((res) => {
        if (cancelled) return
        setDevices(res.devices)
        if (search.serial && res.devices.some((d) => d.serial === search.serial)) {
          setSelectedSerial(search.serial)
        } else if (!selectedSerial && res.devices.length > 0) {
          setSelectedSerial(res.devices[0].serial)
        }
      })
      .catch(() => {
        if (!cancelled) setDevicesError('We couldn’t load your devices right now.')
      })
      .finally(() => {
        if (!cancelled) setDevicesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authReady, user?.id])

  const selectedDevice = devices.find((d) => d.serial === selectedSerial)
  const oneTimePlan = isOneTimePlan(planId) ? pearCarePlans.find((p) => p.id === planId)! : undefined
  const subPlan = !isOneTimePlan(planId) ? careService?.plans.find((p) => p.id === planId) : undefined

  const activePriceLabel = oneTimePlan
    ? usd(oneTimePlan.price)
    : subPlan
      ? `${formatPriceCents(billingTerm === 'annual' ? subPlan.annualPriceCents : subPlan.monthlyPriceCents)}/${billingTerm === 'annual' ? 'yr' : 'mo'}`
      : '$0.00'

  const activePlanLabel = oneTimePlan?.label ?? subPlan?.name ?? 'PearCare'
  const activeTermLabel = oneTimePlan
    ? `${oneTimePlan.term} (one-time)`
    : billingTerm === 'annual'
      ? 'Billed annually'
      : 'Billed monthly'

  const resolvedDeviceName =
    target === 'existing'
      ? selectedDevice?.name ?? 'Selected device'
      : customDeviceName.trim() || 'New Pear device'

  const resolvedSerial =
    target === 'existing' ? selectedDevice?.serial : customSerial.trim() || undefined

  const needsSignInForExisting = target === 'existing' && !user
  const missingExistingSelection = target === 'existing' && !!user && !selectedDevice && planId !== 'unlimited'
  const canSubmit = !submitting && !needsSignInForExisting && !missingExistingSelection && email.trim().length > 0

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)

    try {
      if (isOneTimePlan(planId) && oneTimePlan) {
        const payload = {
          planId,
          email: email.trim(),
          paymentMethod,
          deviceName: planId === 'lite' || planId === 'extended' || planId === 'max' ? resolvedDeviceName : 'Pear device',
          deviceSerial: resolvedSerial,
        }
        let orderId: string | null = null
        try {
          const res = await placePearCareOrder({ data: payload })
          if (res?.id) orderId = res.id
        } catch (serverErr) {
          console.warn('Server PearCare order failed, applying client-side fallback:', serverErr)
          const { buildPearCareOrderLine, newOrderId } = await import('@/lib/orders')
          const item = buildPearCareOrderLine({
            planId,
            deviceName: payload.deviceName,
            deviceSerial: payload.deviceSerial,
          })
          const fallbackId = newOrderId()
          const orderRecord = {
            id: fallbackId,
            userId: user?.id ?? null,
            email: payload.email,
            shipping: {
              firstName: user?.name?.split(' ')[0] || 'Pear',
              lastName: user?.name?.split(' ').slice(1).join(' ') || 'Member',
              street: 'Digital Coverage Plan',
              city: 'Cupertino',
              region: 'CA',
              postalCode: '95014',
              country: 'US',
              phone: 'N/A',
            },
            items: [item],
            deliveryMethod: 'standard',
            paymentMethod,
            subtotal: item.unitPrice,
            shippingCost: 0,
            total: item.unitPrice,
            createdAt: new Date().toISOString(),
          }
          const existing = JSON.parse(localStorage.getItem('lumen-orders') || '[]')
          existing.unshift(orderRecord)
          localStorage.setItem('lumen-orders', JSON.stringify(existing))
          orderId = fallbackId
        }

        if (orderId) {
          setConfirmation({
            kind: 'order',
            id: orderId,
            planLabel: oneTimePlan.label,
            termLabel: oneTimePlan.term,
            priceLabel: usd(oneTimePlan.price),
            deviceLabel: resolvedSerial ? `${resolvedDeviceName} (${resolvedSerial})` : resolvedDeviceName,
          })
        }
      } else if (subPlan) {
        await subscribeServiceFn({
          data: {
            serviceId: 'pearcare',
            planId: subPlan.id,
            term: billingTerm,
            paymentMethod: paymentMethod === 'giftcard' ? 'balance' : paymentMethod,
            userEmail: email.trim() || undefined,
          },
        })
        setConfirmation({
          kind: 'subscription',
          planLabel: subPlan.name,
          termLabel: billingTerm === 'annual' ? 'Annual billing' : 'Monthly billing',
          priceLabel: activePriceLabel,
          deviceLabel:
            subPlan.id === 'unlimited'
              ? 'All eligible devices on your Pear Account'
              : resolvedSerial
                ? `${resolvedDeviceName} (${resolvedSerial})`
                : resolvedDeviceName,
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t complete your PearCare purchase. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <div className="min-h-[75vh] bg-[#f5f5f7] py-16 text-[#1d1d1f]">
        <div className="mx-auto max-w-[620px] px-5 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e8f5ec] text-[#1d8e3e]">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <p className="mt-6 text-[13px] font-semibold tracking-wide text-[#1d8e3e] uppercase">
            Coverage Active
          </p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-tight md:text-[42px]">
            You’re protected with PearCare.
          </h1>
          <p className="mt-3 text-[17px] text-[#6e6e73]">
            {confirmation.kind === 'order'
              ? `Order ${confirmation.id} is confirmed. Your coverage details are attached below.`
              : `Your ${confirmation.planLabel} subscription is now active on your Pear Account.`}
          </p>

          <dl className="mt-8 space-y-4 rounded-[22px] border border-black/5 bg-white p-6 text-left shadow-sm">
            <div className="flex justify-between gap-4 border-b border-black/5 pb-3 text-[15px]">
              <dt className="text-[#6e6e73]">Plan</dt>
              <dd className="font-semibold">{confirmation.planLabel}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-black/5 pb-3 text-[15px]">
              <dt className="text-[#6e6e73]">Covered device</dt>
              <dd className="text-right font-semibold">{confirmation.deviceLabel}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-black/5 pb-3 text-[15px]">
              <dt className="text-[#6e6e73]">Term</dt>
              <dd className="font-semibold">{confirmation.termLabel}</dd>
            </div>
            <div className="flex justify-between gap-4 text-[15px]">
              <dt className="text-[#6e6e73]">Total</dt>
              <dd className="font-semibold">{confirmation.priceLabel}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {confirmation.kind === 'order' && (
              <Link
                to="/order/$orderId"
                params={{ orderId: confirmation.id }}
                className="rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
              >
                View Order Receipt
              </Link>
            )}
            <Link
              to="/account"
              search={{ tab: confirmation.kind === 'order' ? 'devices' : 'subscriptions' }}
              className="rounded-full bg-[#1d1d1f] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#333336]"
            >
              {confirmation.kind === 'order' ? 'View My Devices' : 'Manage Subscriptions'}
            </Link>
            <Link
              to="/store"
              className="rounded-full border border-[#d2d2d7] bg-white px-6 py-3 text-[15px] font-medium text-[#1d1d1f] hover:bg-black/5"
            >
              Continue Shopping
            </Link>
          </div>
          <FtuNotice compact className="mt-8" />
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      {/* Sticky Sub-nav */}
      <div className="sticky top-11 z-30 border-b border-black/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-[1120px] items-center justify-between gap-4 px-5">
          <Link to="/pearcare" className="inline-flex items-center gap-1.5 text-[13px] text-[#0066cc] hover:underline">
            <ArrowLeft className="h-4 w-4" /> PearCare
          </Link>
          <span className="text-[14px] font-semibold">
            {activePlanLabel} · {activePriceLabel}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 pt-10 md:pt-14">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[15px] font-semibold text-[#1d8e3e]">PearCare Checkout</p>
            <h1 className="mt-1 text-[34px] leading-tight font-semibold tracking-tight md:text-[48px]">
              Protect your Pear.
            </h1>
            <p className="mt-2 max-w-2xl text-[17px] text-[#6e6e73]">
              Add coverage to an existing device on your Pear Account, or choose a plan for a new or other device.
            </p>
          </div>
          <img
            src="/img/pearcare/pearcare-logo-red.png"
            alt="PearCare"
            className="hidden h-28 w-auto object-contain mix-blend-multiply md:block"
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
          <div className="space-y-12">
            {/* Step 1: Device target */}
            <section>
              <h2 className="text-[24px] leading-tight font-semibold">
                1. Which device? <span className="text-[#6e6e73]">Pick an existing device or enter a new one.</span>
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTarget('existing')}
                  className={`rounded-[16px] border p-5 text-left transition ${
                    target === 'existing'
                      ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                  }`}
                >
                  <Smartphone className="h-5 w-5 text-[#0071e3]" />
                  <p className="mt-3 text-[17px] font-semibold">Add to an existing device</p>
                  <p className="mt-1 text-[13px] text-[#6e6e73]">
                    Sign in to choose a device already registered to your Pear Account.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTarget('new')}
                  className={`rounded-[16px] border p-5 text-left transition ${
                    target === 'new'
                      ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                  }`}
                >
                  <ShieldCheck className="h-5 w-5 text-[#1d8e3e]" />
                  <p className="mt-3 text-[17px] font-semibold">Cover a new or other device</p>
                  <p className="mt-1 text-[13px] text-[#6e6e73]">
                    Buy standalone PearCare for a gift or a device not yet on your account.
                  </p>
                </button>
              </div>

              {/* Existing device picker or sign-in prompt */}
              {target === 'existing' && (
                <div className="mt-5">
                  {!authReady ? (
                    <div className="rounded-[18px] bg-[#f5f5f7] p-6 text-[14px] text-[#6e6e73]">
                      Checking your Pear Account…
                    </div>
                  ) : !user ? (
                    <div className="rounded-[20px] border border-[#d2d2d7] bg-[#f5f5f7] p-7">
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-[19px] font-semibold text-[#1d1d1f]">
                            Sign in to add PearCare to your existing devices.
                          </p>
                          <p className="mt-1 text-[14px] text-[#6e6e73]">
                            We’ll load every Pear device from your order history so you can pick the one you want to protect.
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2.5">
                          <Link
                            to="/account/sign-in"
                            search={{ redirect: '/buy/pearcare?target=existing' }}
                            className="rounded-full bg-[#0071e3] px-6 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                          >
                            Sign In
                          </Link>
                          <Link
                            to="/account/create"
                            search={{ redirect: '/buy/pearcare?target=existing' }}
                            className="rounded-full border border-[#d2d2d7] bg-white px-5 py-2.5 text-[14px] font-medium text-[#1d1d1f] hover:bg-black/[0.04]"
                          >
                            Create Account
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : devicesLoading ? (
                    <div className="rounded-[18px] bg-[#f5f5f7] p-6 text-[14px] text-[#6e6e73]">
                      Loading devices on {user.email}…
                    </div>
                  ) : devicesError ? (
                    <div className="rounded-[18px] bg-[#fff2f4] p-5 text-[14px] text-[#e30000]">
                      {devicesError}
                    </div>
                  ) : devices.length === 0 ? (
                    <div className="rounded-[20px] border border-[#d2d2d7] bg-[#f5f5f7] p-6">
                      <p className="text-[16px] font-semibold">No Pear devices found on {user.email}.</p>
                      <p className="mt-1 text-[14px] text-[#6e6e73]">
                        Place an order while signed in for your devices to appear here automatically, or switch to
                        &ldquo;Cover a new or other device&rdquo; above.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setTarget('new')}
                          className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                        >
                          Enter device manually
                        </button>
                        <Link
                          to="/store"
                          className="rounded-full border border-[#d2d2d7] bg-white px-5 py-2 text-[14px] font-medium hover:bg-black/5"
                        >
                          Shop the Pear Store
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[13px] text-[#6e6e73]">
                        Signed in as <span className="font-semibold text-[#1d1d1f]">{user.email}</span> · Select a device:
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {devices.map((d) => {
                          const selected = selectedSerial === d.serial
                          return (
                            <button
                              key={d.serial}
                              type="button"
                              onClick={() => setSelectedSerial(d.serial)}
                              className={`flex items-center gap-4 rounded-[16px] border p-4 text-left transition ${
                                selected
                                  ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                                  : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                              }`}
                            >
                              <img src={cdn(d.image, 160)} alt="" className="h-14 w-14 shrink-0 object-contain" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[15px] font-semibold">{d.name}</p>
                                <p className="truncate font-mono text-[11px] text-[#6e6e73]">{d.serial}</p>
                                <p className="mt-1 text-[12px] text-[#6e6e73]">
                                  Purchased {fmtDate(new Date(d.orderedAt))}
                                </p>
                                {d.care ? (
                                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1d8e3e]">
                                    <ShieldCheck className="h-3.5 w-3.5" /> {d.care.plan}
                                  </p>
                                ) : (
                                  <p className="mt-1 text-[11px] text-[#86868b]">Limited Warranty (1 year)</p>
                                )}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* New / other device fields */}
              {target === 'new' && (
                <div className="mt-5 grid gap-3 rounded-[18px] bg-[#f5f5f7] p-5 sm:grid-cols-2">
                  <label className="block text-[13px]">
                    <span className="font-medium text-[#1d1d1f]">Device name (optional)</span>
                    <input
                      type="text"
                      value={customDeviceName}
                      onChange={(e) => setCustomDeviceName(e.target.value)}
                      placeholder="e.g. PearPhone 11 Pro"
                      className="mt-1.5 h-12 w-full rounded-[12px] border border-[#86868b] bg-white px-4 text-[15px] outline-none focus:border-[#0071e3]"
                    />
                  </label>
                  <label className="block text-[13px]">
                    <span className="font-medium text-[#1d1d1f]">Serial number (optional)</span>
                    <input
                      type="text"
                      value={customSerial}
                      onChange={(e) => setCustomSerial(e.target.value)}
                      placeholder="e.g. PRF3K9Q2LX7M"
                      className="mt-1.5 h-12 w-full rounded-[12px] border border-[#86868b] bg-white px-4 font-mono text-[15px] outline-none focus:border-[#0071e3]"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Step 2: Plan selection */}
            <section>
              <h2 className="text-[24px] leading-tight font-semibold">
                2. Choose your plan. <span className="text-[#6e6e73]">One-time or recurring protection.</span>
              </h2>

              <p className="mt-5 text-[13px] font-semibold tracking-wide text-[#6e6e73] uppercase">
                Multi-Year Coverage (One-Time)
              </p>
              <div className="mt-3 space-y-3" role="radiogroup" aria-label="One-time PearCare plans">
                {pearCarePlans.map((p) => {
                  const selected = planId === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPlanId(p.id)}
                      className={`block w-full rounded-[16px] border px-5 py-4 text-left transition ${
                        selected
                          ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                          : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                      }`}
                    >
                      <span className="flex items-start justify-between gap-4">
                        <span>
                          <span className="flex items-center gap-2 text-[17px] font-semibold">
                            {p.label}
                            {p.id === 'extended' && (
                              <span className="rounded-full bg-[#0071e3] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                                Popular
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[14px] text-[#6e6e73]">
                            {p.term}. {p.detail}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-[17px] font-semibold">{usd(p.price)}</span>
                          <span className="block text-[12px] text-[#6e6e73]">One-time</span>
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>

              {careService && (
                <>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-wide text-[#1d8e3e] uppercase">
                      <Sparkles className="h-3.5 w-3.5" /> PearCare+ Subscription
                    </p>
                    <div className="inline-flex rounded-full bg-[#f5f5f7] p-1 text-[12px] font-medium">
                      <button
                        type="button"
                        onClick={() => setBillingTerm('monthly')}
                        className={`rounded-full px-3.5 py-1 transition ${
                          billingTerm === 'monthly' ? 'bg-white text-[#1d1d1f] shadow-sm' : 'text-[#6e6e73]'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        type="button"
                        onClick={() => setBillingTerm('annual')}
                        className={`rounded-full px-3.5 py-1 transition ${
                          billingTerm === 'annual' ? 'bg-white text-[#1d1d1f] shadow-sm' : 'text-[#6e6e73]'
                        }`}
                      >
                        Annual
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 space-y-3" role="radiogroup" aria-label="PearCare+ subscription plans">
                    {careService.plans.map((p) => {
                      const pid = p.id as SelectedPlanId
                      const selected = planId === pid
                      const price = billingTerm === 'annual' ? p.annualPriceCents : p.monthlyPriceCents
                      const discount = calculateAnnualDiscount(p.monthlyPriceCents, p.annualPriceCents)
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setPlanId(pid)}
                          className={`block w-full rounded-[16px] border px-5 py-4 text-left transition ${
                            selected
                              ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                              : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                          }`}
                        >
                          <span className="flex items-start justify-between gap-4">
                            <span>
                              <span className="flex flex-wrap items-center gap-2 text-[17px] font-semibold">
                                {p.name}
                                {p.badge && (
                                  <span className="rounded-full bg-[#e8f5ec] px-2.5 py-0.5 text-[10px] font-semibold text-[#1d8e3e]">
                                    {p.badge}
                                  </span>
                                )}
                              </span>
                              <span className="mt-0.5 block text-[14px] text-[#6e6e73]">
                                {p.usersCount} · {p.description}
                              </span>
                            </span>
                            <span className="shrink-0 text-right">
                              <span className="block text-[17px] font-semibold">
                                {formatPriceCents(price)}/{billingTerm === 'annual' ? 'yr' : 'mo'}
                              </span>
                              {billingTerm === 'annual' && discount > 0 && (
                                <span className="block text-[11px] font-medium text-[#1d8e3e]">Save {discount}%</span>
                              )}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </section>

            {/* Step 3: Contact & Payment */}
            <section>
              <h2 className="text-[24px] leading-tight font-semibold">
                3. Contact & payment. <span className="text-[#6e6e73]">Instant digital activation.</span>
              </h2>
              <div className="mt-5 space-y-5">
                <label className="block max-w-md text-[14px]">
                  <span className="font-medium text-[#1d1d1f]">Receipt & confirmation email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-12 w-full rounded-[12px] border border-[#86868b] bg-white px-4 text-[16px] outline-none focus:border-[#0071e3]"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { id: 'pearpay' as const, label: 'PearPay', icon: Smartphone },
                    { id: 'card' as const, label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'giftcard' as const, label: 'Pear Gift Card', icon: Gift },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`flex items-center gap-3 rounded-[14px] border px-4 py-3.5 text-left transition ${
                        paymentMethod === id
                          ? 'border-[#0071e3] bg-[#f5f9ff] shadow-[0_0_0_1px_#0071e3]'
                          : 'border-[#d2d2d7] bg-white hover:border-[#86868b]'
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0 text-[#1d1d1f]" />
                      <span className="text-[14px] font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Summary */}
          <aside className="lg:sticky lg:top-[84px] lg:self-start">
            <div className="rounded-[24px] bg-[#f5f5f7] p-7">
              <div className="flex items-center gap-2">
                <img src="/img/pearcare/pearcare-logo-red.png" alt="" className="h-14 w-auto object-contain mix-blend-multiply" />
                <div>
                  <h3 className="text-[19px] font-semibold">Summary</h3>
                  <p className="text-[12px] text-[#6e6e73]">Instant activation · No shipping</p>
                </div>
              </div>

              <dl className="mt-6 space-y-3 border-t border-black/10 pt-5 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6e6e73]">Plan</dt>
                  <dd className="text-right font-semibold">{activePlanLabel}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6e6e73]">Term</dt>
                  <dd className="text-right">{activeTermLabel}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6e6e73]">Device</dt>
                  <dd className="text-right font-medium">
                    {planId === 'unlimited'
                      ? 'All account devices'
                      : target === 'existing'
                        ? selectedDevice
                          ? selectedDevice.name
                          : user
                            ? 'Select a device'
                            : 'Sign in required'
                        : resolvedDeviceName}
                  </dd>
                </div>
                {resolvedSerial && planId !== 'unlimited' && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6e6e73]">Serial</dt>
                    <dd className="font-mono text-[12px]">{resolvedSerial}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-black/10 pt-4 text-[19px] font-semibold">
                  <dt>Total</dt>
                  <dd>{activePriceLabel}</dd>
                </div>
              </dl>

              <ul className="mt-5 space-y-2 border-t border-black/10 pt-5 text-[12px] text-[#6e6e73]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#1d8e3e]" /> Unlimited accidental damage repairs</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#1d8e3e]" /> Battery service below 80% health</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#1d8e3e]" /> 24/7 priority Pear support</li>
              </ul>

              {error && (
                <p role="alert" className="mt-4 rounded-[12px] bg-[#fff2f4] px-4 py-3 text-[13px] text-[#e30000]">
                  {error}
                </p>
              )}

              {needsSignInForExisting ? (
                <Link
                  to="/account/sign-in"
                  search={{ redirect: '/buy/pearcare?target=existing' }}
                  className="mt-6 block w-full rounded-full bg-[#0071e3] px-6 py-3.5 text-center text-[15px] font-medium text-white hover:bg-[#0077ed]"
                >
                  Sign In to Continue
                </Link>
              ) : (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="mt-6 w-full rounded-full bg-[#0071e3] px-6 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:bg-[#0071e3]/40"
                >
                  {submitting ? 'Activating PearCare…' : `Complete Purchase · ${activePriceLabel}`}
                </button>
              )}

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#6e6e73]">
                <Lock className="h-3 w-3" /> FTU order — no payment is charged.
              </p>
            </div>
            <FtuNotice compact className="mt-4 text-center" />
          </aside>
        </form>
      </div>
    </div>
  )
}
