import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { FtuNotice } from '@/components/FtuNotice'
import { ServiceIcon } from '@/components/ServiceIcon'
import {
  calculateAnnualDiscount,
  formatPriceCents,
  getService,
} from '@/data/subscriptions'
import { getAccountSubscriptions, subscribeServiceFn, type AccountSubscription } from '@/lib/subscriptions'

export const Route = createFileRoute('/subscribe/$serviceId')({
  loader: async ({ params }) => {
    const service = getService(params.serviceId)
    if (!service) throw notFound()
    const activeSubs = await getAccountSubscriptions()
    const existing = activeSubs.find((s) => s.serviceId === service.id)
    return { service, existing }
  },
  head: ({ loaderData }) => {
    const s = loaderData?.service
    return {
      meta: s
        ? [
            { title: `Subscribe to ${s.name} - Pear` },
            { name: 'description', content: `Choose your ${s.name} plan and payment term. ${s.tagline}` },
          ]
        : [],
    }
  },
  component: ServiceSubscribePage,
})

function ServiceSubscribePage() {
  const { service, existing } = Route.useLoaderData()

  const defaultPlan = service.plans.find((p) => p.popular) || service.plans[0]
  const [selectedPlanId, setSelectedPlanId] = useState<string>(existing?.planId || defaultPlan.id)
  const [term, setTerm] = useState<'monthly' | 'annual'>(existing?.term || 'monthly')
  const [paymentMethod, setPaymentMethod] = useState<'pearpay' | 'card' | 'balance'>(
    existing?.paymentMethod || 'pearpay',
  )
  const [guestEmail, setGuestEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successSub, setSuccessSub] = useState<AccountSubscription | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const selectedPlan = service.plans.find((p) => p.id === selectedPlanId) || defaultPlan
  const activePriceCents = term === 'annual' ? selectedPlan.annualPriceCents : selectedPlan.monthlyPriceCents
  const discount = calculateAnnualDiscount(selectedPlan.monthlyPriceCents, selectedPlan.annualPriceCents)

  const handleSubscribe = async () => {
    setIsSubmitting(true)
    setErrorMsg(null)
    try {
      const res = await subscribeServiceFn({
        data: {
          serviceId: service.id,
          planId: selectedPlan.id,
          term,
          paymentMethod,
          userEmail: guestEmail.trim() || undefined,
        },
      })
      setSuccessSub(res)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not complete subscription. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Renewal date preview
  const renewsInDays = service.trialDays > 0 ? service.trialDays : term === 'annual' ? 365 : 30
  const previewDate = new Date()
  previewDate.setDate(previewDate.getDate() + renewsInDays)
  const renewalDateStr = previewDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  if (successSub) {
    return (
      <div className="bg-[#f5f5f7] min-h-[80vh] py-16 text-[#1d1d1f]">
        <div className="mx-auto max-w-[640px] px-5 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e8f5ec] text-[#1d8e3e]">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <p className="mt-6 text-[14px] font-semibold text-[#1d8e3e] uppercase tracking-wide">
            {service.trialDays > 0 ? 'Trial Activated' : 'Subscription Confirmed'}
          </p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-tight md:text-[40px]">
            Welcome to {service.name}
          </h1>
          <p className="mt-3 text-[17px] text-[#6e6e73]">
            Your {selectedPlan.name} plan is now active on your Pear Account.
          </p>

          <div className="mt-8 rounded-[20px] bg-white p-6 text-left shadow-sm border border-black/5 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-black/5">
              <span className="text-[14px] text-[#6e6e73]">Service</span>
              <span className="flex items-center gap-2 font-semibold text-[15px]">
                <ServiceIcon serviceId={service.id} image={service.image} name={service.name} className="h-6 w-6" decorative />
                {service.name}
              </span>
            </div>
            <div className="flex items-center justify-between pb-4 border-b border-black/5">
              <span className="text-[14px] text-[#6e6e73]">Plan Tier</span>
              <span className="font-semibold text-[15px]">{selectedPlan.name}</span>
            </div>
            <div className="flex items-center justify-between pb-4 border-b border-black/5">
              <span className="text-[14px] text-[#6e6e73]">Billing Frequency</span>
              <span className="font-semibold text-[15px] capitalize">{term}</span>
            </div>
            <div className="flex items-center justify-between pb-4 border-b border-black/5">
              <span className="text-[14px] text-[#6e6e73]">Recurring Price</span>
              <span className="font-semibold text-[15px]">
                {formatPriceCents(activePriceCents)}/{term === 'annual' ? 'year' : 'month'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-[#6e6e73]">
                {service.trialDays > 0 ? 'First charge date' : 'Next renewal date'}
              </span>
              <span className="font-semibold text-[15px]">{renewalDateStr}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row justify-center">
            <Link
              to="/account"
              search={{ tab: 'subscriptions' }}
              className="rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#0077ed] transition"
            >
              Manage in Pear Account
            </Link>
            <Link
              to="/subscribe"
              className="rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-[#1d1d1f] hover:bg-black/5 transition border border-black/10"
            >
              Explore Other Subscriptions
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#f5f5f7] pb-24 text-[#1d1d1f]">
      {/* Top Breadcrumb Header */}
      <div className="border-b border-black/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-[1080px] items-center justify-between px-5">
          <Link
            to="/subscribe"
            className="flex items-center gap-1 text-[13px] text-[#0066cc] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> All Subscriptions
          </Link>
          <div className="flex items-center gap-2.5">
            <ServiceIcon serviceId={service.id} image={service.image} name={service.name} className="h-6 w-6 ring-1 ring-black/10" decorative />
            <span className="text-[14px] font-semibold">{service.name}</span>
            <span className="text-[12px] text-[#6e6e73]">
              From {formatPriceCents(term === 'annual' ? defaultPlan.annualPriceCents : defaultPlan.monthlyPriceCents)}/
              {term === 'annual' ? 'yr' : 'mo'}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1080px] px-5 pt-8 space-y-10">
        {/* Existing subscription alert if active */}
        {existing && (
          <div className="flex items-center justify-between rounded-[16px] bg-[#eef5ff] p-4 text-[14px] text-[#0066cc] border border-[#0066cc]/20">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 shrink-0" />
              <span>
                You currently have an active <strong>{existing.planId}</strong> plan billed{' '}
                <strong>{existing.term}</strong>. You can switch plans or change payment terms below.
              </span>
            </div>
            <Link
              to="/account"
              search={{ tab: 'subscriptions' }}
              className="shrink-0 font-semibold underline hover:no-underline ml-4"
            >
              Manage Subscription ›
            </Link>
          </div>
        )}

        {/* Hero Section */}
        <section className="grid gap-8 rounded-[24px] bg-white p-8 md:grid-cols-[1fr_1fr] md:p-12 shadow-sm border border-black/5 items-center">
          <div>
            <ServiceIcon
              serviceId={service.id}
              image={service.image}
              name={service.name}
              className="h-14 w-14 shadow-sm ring-1 ring-black/5"
              decorative
            />
            <h1 className="mt-4 text-[34px] font-semibold tracking-tight md:text-[46px]">{service.name}</h1>
            <p className="mt-2 text-[18px] text-[#6e6e73] leading-relaxed">{service.tagline}</p>
            <p className="mt-4 text-[15px] text-[#6e6e73] leading-relaxed">{service.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {service.trialDays > 0 && (
                <span className="rounded-full bg-[#eef5ff] px-3 py-1 text-[12px] font-semibold text-[#0071e3]">
                  {service.trialDays}-Day Free Trial Included
                </span>
              )}
              <span className="rounded-full bg-[#f5f5f7] px-3 py-1 text-[12px] font-medium text-[#6e6e73]">
                Cancel Anytime in Pear Account
              </span>
              <span className="rounded-full bg-[#f5f5f7] px-3 py-1 text-[12px] font-medium text-[#6e6e73]">
                Zero Ad Trackers
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <ServiceIcon
              serviceId={service.id}
              image={service.image}
              name={service.name}
              className="h-52 w-52 md:h-64 md:w-64 shadow-xl ring-1 ring-black/5"
            />
          </div>
        </section>

        {/* Main Selection & Purchasing Area */}
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            {/* Step 1: Payment Term */}
            <section className="rounded-[20px] bg-white p-6 shadow-sm border border-black/5 md:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[20px] font-semibold">1. Choose Payment Term</h2>
                  <p className="mt-1 text-[14px] text-[#6e6e73]">
                    Select whether you want to be billed each month or pay once a year.
                  </p>
                </div>
                {discount > 0 && (
                  <span className="hidden sm:inline rounded-full bg-[#e8f5ec] px-3 py-1 text-[12px] font-semibold text-[#1d8e3e]">
                    Save up to {discount}% with Annual
                  </span>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setTerm('monthly')}
                  className={`flex flex-col justify-between rounded-[16px] border p-5 text-left transition ${
                    term === 'monthly'
                      ? 'border-[#0071e3] bg-[#f0f7ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                  }`}
                >
                  <div>
                    <span className="text-[16px] font-semibold">Monthly billing</span>
                    <p className="mt-1 text-[12px] text-[#6e6e73]">Pay month-to-month, cancel anytime</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/5">
                    <p className="text-[20px] font-bold">
                      {formatPriceCents(selectedPlan.monthlyPriceCents)}
                      <span className="text-[12px] font-normal text-[#6e6e73]">/month</span>
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTerm('annual')}
                  className={`relative flex flex-col justify-between rounded-[16px] border p-5 text-left transition ${
                    term === 'annual'
                      ? 'border-[#0071e3] bg-[#f0f7ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                  }`}
                >
                  {discount > 0 && (
                    <span className="absolute -top-2.5 right-4 rounded-full bg-[#1d8e3e] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white shadow-sm">
                      Save {discount}%
                    </span>
                  )}
                  <div>
                    <span className="text-[16px] font-semibold">Annual billing</span>
                    <p className="mt-1 text-[12px] text-[#6e6e73]">Billed once per year, best savings</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/5">
                    <p className="text-[20px] font-bold">
                      {formatPriceCents(selectedPlan.annualPriceCents)}
                      <span className="text-[12px] font-normal text-[#6e6e73]">/year</span>
                    </p>
                    <p className="text-[11px] text-[#1d8e3e]">
                      Equivalent to {formatPriceCents(Math.round(selectedPlan.annualPriceCents / 12))}/month
                    </p>
                  </div>
                </button>
              </div>
            </section>

            {/* Step 2: Plan Tier */}
            <section className="rounded-[20px] bg-white p-6 shadow-sm border border-black/5 md:p-8">
              <h2 className="text-[20px] font-semibold">2. Select Your Plan</h2>
              <p className="mt-1 text-[14px] text-[#6e6e73]">
                Pick the tier that fits your personal or household requirements.
              </p>

              <div className="mt-6 space-y-4">
                {service.plans.map((p) => {
                  const isSelected = p.id === selectedPlanId
                  const price = term === 'annual' ? p.annualPriceCents : p.monthlyPriceCents
                  const planDiscount = calculateAnnualDiscount(p.monthlyPriceCents, p.annualPriceCents)

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`w-full rounded-[16px] border p-5 text-left transition ${
                        isSelected
                          ? 'border-[#0071e3] bg-[#f0f7ff]/60 shadow-[0_0_0_1px_#0071e3]'
                          : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[17px] font-semibold">{p.name}</span>
                            {p.badge && (
                              <span className="rounded-full bg-[#eef5ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#0071e3]">
                                {p.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[13px] text-[#6e6e73]">{p.description}</p>
                          {(p.storage || p.usersCount) && (
                            <p className="mt-1 text-[12px] font-medium text-[#1d1d1f]">
                              {[p.storage, p.usersCount].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="text-[22px] font-bold text-[#1d1d1f]">
                            {formatPriceCents(price)}
                            <span className="text-[13px] font-normal text-[#6e6e73]">
                              /{term === 'annual' ? 'yr' : 'mo'}
                            </span>
                          </p>
                          {term === 'annual' && planDiscount > 0 && (
                            <p className="text-[11px] text-[#1d8e3e]">Save {planDiscount}%</p>
                          )}
                        </div>
                      </div>

                      <ul className="mt-4 grid gap-2 pt-4 border-t border-black/5 text-[13px] text-[#1d1d1f] sm:grid-cols-2">
                        {p.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="h-4 w-4 shrink-0 text-[#0071e3] mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Step 3: Payment Method */}
            <section className="rounded-[20px] bg-white p-6 shadow-sm border border-black/5 md:p-8">
              <h2 className="text-[20px] font-semibold">3. Select Payment Method</h2>
              <p className="mt-1 text-[14px] text-[#6e6e73]">
                Subscriptions are billed safely and automatically using your saved payment method.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pearpay')}
                  className={`flex items-center gap-3 rounded-[14px] border p-4 text-left transition ${
                    paymentMethod === 'pearpay'
                      ? 'border-[#0071e3] bg-[#f0f7ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                  }`}
                >
                  <Lock className="h-5 w-5 text-[#0071e3]" />
                  <div>
                    <span className="block text-[14px] font-semibold">PearPay</span>
                    <span className="block text-[11px] text-[#6e6e73]">Instant 1-Click</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center gap-3 rounded-[14px] border p-4 text-left transition ${
                    paymentMethod === 'card'
                      ? 'border-[#0071e3] bg-[#f0f7ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-[#0071e3]" />
                  <div>
                    <span className="block text-[14px] font-semibold">Credit Card</span>
                    <span className="block text-[11px] text-[#6e6e73]">Visa, MC, Amex</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('balance')}
                  className={`flex items-center gap-3 rounded-[14px] border p-4 text-left transition ${
                    paymentMethod === 'balance'
                      ? 'border-[#0071e3] bg-[#f0f7ff] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b] bg-white'
                  }`}
                >
                  <Sparkles className="h-5 w-5 text-[#0071e3]" />
                  <div>
                    <span className="block text-[14px] font-semibold">Pear Balance</span>
                    <span className="block text-[11px] text-[#6e6e73]">$100.00 available</span>
                  </div>
                </button>
              </div>

              {/* Guest / Account prompt */}
              <div className="mt-6 pt-5 border-t border-black/5">
                <label className="block text-[13px]">
                  <span className="text-[#6e6e73]">Pear Account Email for this subscription:</span>
                  <input
                    type="email"
                    placeholder="lucasmack0920@gmail.com"
                    defaultValue="lucasmack0920@gmail.com"
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="mt-1 h-11 w-full rounded-[10px] border border-[#d2d2d7] px-4 text-[15px] outline-none focus:border-[#0071e3]"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Sticky Order Summary Sidebar */}
          <div>
            <div className="sticky top-20 rounded-[20px] bg-white p-6 shadow-sm border border-black/5 md:p-8 space-y-6">
              <h3 className="text-[20px] font-semibold">Subscription Summary</h3>

              <div className="space-y-3 text-[14px]">
                <div className="flex justify-between pb-3 border-b border-black/5">
                  <span className="text-[#6e6e73]">Service</span>
                  <span className="font-semibold">{service.name}</span>
                </div>
                <div className="flex justify-between pb-3 border-b border-black/5">
                  <span className="text-[#6e6e73]">Selected Tier</span>
                  <span className="font-semibold">{selectedPlan.name}</span>
                </div>
                <div className="flex justify-between pb-3 border-b border-black/5">
                  <span className="text-[#6e6e73]">Billing Cycle</span>
                  <span className="font-semibold capitalize">{term}</span>
                </div>
                <div className="flex justify-between pb-3 border-b border-black/5">
                  <span className="text-[#6e6e73]">Free Trial</span>
                  <span className="font-semibold text-[#0071e3]">
                    {service.trialDays > 0 ? `${service.trialDays} Days Free` : 'None'}
                  </span>
                </div>
                <div className="flex justify-between pb-3 border-b border-black/5">
                  <span className="text-[#6e6e73]">First Billing Date</span>
                  <span className="font-semibold">{renewalDateStr}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-[16px] font-semibold">Recurring Total</span>
                  <div className="text-right">
                    <p className="text-[22px] font-bold text-[#1d1d1f]">
                      {formatPriceCents(activePriceCents)}
                    </p>
                    <p className="text-[12px] text-[#6e6e73]">
                      per {term === 'annual' ? 'year' : 'month'}
                    </p>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-[10px] bg-[#fff2f2] p-3 text-[13px] text-[#e30000]">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubscribe}
                className="w-full rounded-full bg-[#0071e3] py-3.5 text-[15px] font-semibold text-white shadow-sm hover:bg-[#0077ed] transition disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Activating…'
                  : existing
                    ? `Update to ${selectedPlan.name} Plan`
                    : service.trialDays > 0
                      ? `Start ${service.trialDays}-Day Free Trial`
                      : 'Subscribe Now'}
              </button>

              <p className="text-[12px] text-[#86868b] text-center leading-normal">
                Renews automatically at {formatPriceCents(activePriceCents)}/{term === 'annual' ? 'year' : 'month'}{' '}
                starting {renewalDateStr}. You can cancel anytime online in your Pear Account settings with no fee.
              </p>
            </div>
          </div>
        </div>

        {/* Specifications & FAQs */}
        <section className="grid gap-8 rounded-[20px] bg-white p-8 md:grid-cols-2 md:p-10 shadow-sm border border-black/5">
          <div>
            <h3 className="text-[19px] font-semibold">Technical Highlights</h3>
            <dl className="mt-4 space-y-3 text-[14px]">
              {service.specs.map((sp, i) => (
                <div key={i} className="pb-2.5 border-b border-black/5">
                  <dt className="text-[12px] text-[#6e6e73] uppercase tracking-wider">{sp.label}</dt>
                  <dd className="mt-0.5 font-medium text-[#1d1d1f]">{sp.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="text-[19px] font-semibold">Questions & Answers</h3>
            <div className="mt-4 space-y-4">
              {service.faqs.map((f, i) => (
                <div key={i}>
                  <h4 className="font-semibold text-[14px]">{f.q}</h4>
                  <p className="mt-1 text-[13px] text-[#6e6e73] leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FtuNotice className="mt-8" />
      </div>
    </div>
  )
}
