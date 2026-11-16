import { Link, createFileRoute } from '@tanstack/react-router'
import {
  Check,
  CreditCard,
  HelpCircle,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { FtuNotice } from '@/components/FtuNotice'
import { ServiceIcon } from '@/components/ServiceIcon'
import {
  calculateAnnualDiscount,
  formatPriceCents,
  getAllServices,
} from '@/data/subscriptions'

export const Route = createFileRoute('/subscribe/')({
  head: () => ({
    meta: [
      { title: 'Pear Services & Subscriptions - Pear' },
      {
        name: 'description',
        content:
          'Subscribe to Pear One, Pear Music, PearTV+, PearCloud, and more. Choose monthly or annual payment terms with free trials.',
      },
    ],
  }),
  component: SubscriptionsCatalogPage,
})

const bundledServiceIds = [
  'pear-music',
  'peartv',
  'pearcloud',
  'pearpodcasts',
  'pearnews',
  'pearbooks',
]

function SubscriptionsCatalogPage() {
  const [term, setTerm] = useState<'monthly' | 'annual'>('monthly')
  const services = getAllServices()
  const pearOne = services.find((s) => s.id === 'pear-one')!
  const standalone = services.filter((s) => s.id !== 'pear-one')

  return (
    <div className="bg-[#f5f5f7] pb-24 text-[#1d1d1f]">
      {/* Hero header */}
      <div className="border-b border-black/10 bg-white pt-14 pb-12">
        <div className="mx-auto max-w-[1080px] px-5 text-center">
          <p className="text-[14px] font-semibold tracking-wide text-[#bf4800] uppercase">Pear Services</p>
          <h1 className="mt-2 text-[40px] font-semibold tracking-tight md:text-[56px]">
            Endless entertainment. Total peace of mind.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-relaxed text-[#6e6e73] md:text-[21px]">
            Award-winning originals, 100 million songs, secure cloud backup, and breakthrough apps designed seamlessly
            for all your Pear devices.
          </p>

          {/* Billing term segmented control */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <div className="inline-flex rounded-full bg-[#f5f5f7] p-1 border border-black/5">
              <button
                type="button"
                onClick={() => setTerm('monthly')}
                className={`rounded-full px-5 py-2 text-[14px] font-medium transition ${
                  term === 'monthly'
                    ? 'bg-white text-[#1d1d1f] shadow-sm'
                    : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                Monthly billing
              </button>
              <button
                type="button"
                onClick={() => setTerm('annual')}
                className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-[14px] font-medium transition ${
                  term === 'annual'
                    ? 'bg-white text-[#1d1d1f] shadow-sm'
                    : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                <span>Annual billing</span>
                <span className="rounded-full bg-[#e8f5ec] px-2 py-0.5 text-[11px] font-semibold text-[#1d8e3e]">
                  Save up to 17%
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1080px] px-5 pt-12 space-y-12">
        {/* Featured Pear One bundle */}
        <section className="overflow-hidden rounded-[24px] bg-gradient-to-br from-[#1d1d1f] via-[#2c2c2e] to-[#1c1c1e] text-white shadow-xl">
          <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_1fr] md:p-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#0071e3]" /> The All-In-One Bundle
              </div>
              <div className="mt-4 flex items-center gap-4">
                <ServiceIcon
                  serviceId={pearOne.id}
                  image={pearOne.image}
                  name={pearOne.name}
                  className="h-14 w-14 shadow-lg ring-2 ring-white/15"
                  decorative
                />
                <h2 className="text-[32px] font-semibold tracking-tight md:text-[44px]">Pear One</h2>
              </div>
              <p className="mt-2 text-[17px] text-white/80 leading-relaxed">{pearOne.tagline}</p>
              <p className="mt-4 text-[14px] text-white/70">
                Bundles Pear Music, PearTV+, PearPodcasts+, PearNews+, PearBooks+, and PearCloud storage into one simple
                bill.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {pearOne.plans.map((p) => {
                  const price = term === 'annual' ? p.annualPriceCents : p.monthlyPriceCents
                  const discount = calculateAnnualDiscount(p.monthlyPriceCents, p.annualPriceCents)
                  return (
                    <div
                      key={p.id}
                      className="rounded-[16px] bg-white/10 p-4 backdrop-blur-md border border-white/10"
                    >
                      <span className="text-[13px] font-semibold text-white/90">{p.name}</span>
                      <p className="mt-2 text-[20px] font-bold text-white">
                        {formatPriceCents(price)}
                        <span className="text-[12px] font-normal text-white/60">
                          /{term === 'annual' ? 'yr' : 'mo'}
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] text-white/70">{p.storage} · {p.usersCount}</p>
                      {term === 'annual' && discount > 0 && (
                        <p className="mt-1 text-[11px] text-[#30d158]">Save {discount}%</p>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/subscribe/$serviceId"
                  params={{ serviceId: 'pear-one' }}
                  className="rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#0077ed] transition"
                >
                  Subscribe to Pear One
                </Link>
                <Link
                  to="/subscribe/$serviceId"
                  params={{ serviceId: 'pear-one' }}
                  className="text-[14px] text-white/80 hover:text-white underline underline-offset-4"
                >
                  View full plan details ›
                </Link>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-6">
              <ServiceIcon
                serviceId={pearOne.id}
                image={pearOne.image}
                name="Pear One"
                className="h-44 w-44 md:h-52 md:w-52 shadow-2xl ring-4 ring-white/10"
              />
              <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white/[0.06] px-4 py-3 border border-white/10">
                {bundledServiceIds.map((id) => {
                  const b = services.find((s) => s.id === id)
                  if (!b) return null
                  return (
                    <Link
                      key={id}
                      to="/subscribe/$serviceId"
                      params={{ serviceId: id }}
                      title={b.name}
                      className="transition hover:scale-110"
                    >
                      <ServiceIcon
                        serviceId={b.id}
                        image={b.image}
                        name={b.name}
                        className="h-9 w-9 shadow-md ring-1 ring-white/15"
                      />
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Standalone services grid */}
        <div>
          <div className="mb-6 flex items-baseline justify-between">
            <div>
              <h2 className="text-[24px] font-semibold tracking-tight md:text-[32px]">Individual Subscriptions</h2>
              <p className="text-[14px] text-[#6e6e73]">
                Subscribe to individual services tailored to your specific passions.
              </p>
            </div>
            <Link
              to="/account"
              search={{ tab: 'subscriptions' }}
              className="text-[14px] font-medium text-[#0066cc] hover:underline hidden sm:inline"
            >
              Manage active subscriptions ›
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {standalone.map((s) => {
              const primaryPlan = s.plans.find((p) => p.popular) || s.plans[0]
              const price = term === 'annual' ? primaryPlan.annualPriceCents : primaryPlan.monthlyPriceCents
              const discount = calculateAnnualDiscount(primaryPlan.monthlyPriceCents, primaryPlan.annualPriceCents)

              return (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-[20px] bg-white p-6 shadow-sm border border-black/5 transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <ServiceIcon
                        serviceId={s.id}
                        image={s.image}
                        name={s.name}
                        className="h-12 w-12 shadow-sm ring-1 ring-black/5"
                        decorative
                      />
                      {s.trialDays > 0 ? (
                        <span className="text-[12px] font-semibold text-[#0071e3] bg-[#eef5ff] px-2.5 py-1 rounded-full">
                          {s.trialDays}-day free trial
                        </span>
                      ) : (
                        <span className="text-[12px] font-semibold text-[#1d8e3e] bg-[#e8f5ec] px-2.5 py-1 rounded-full">
                          Instant coverage
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-[20px] font-semibold">{s.name}</h3>
                    <p className="mt-1 line-clamp-2 text-[13px] text-[#6e6e73] leading-relaxed">{s.tagline}</p>

                    <div className="mt-4 pt-4 border-t border-black/5">
                      <p className="text-[12px] text-[#6e6e73]">From</p>
                      <p className="text-[26px] font-bold tracking-tight text-[#1d1d1f]">
                        {formatPriceCents(price)}
                        <span className="text-[13px] font-normal text-[#6e6e73]">
                          /{term === 'annual' ? 'year' : 'month'}
                        </span>
                      </p>
                      {term === 'annual' && discount > 0 && (
                        <p className="text-[12px] font-medium text-[#1d8e3e]">Save {discount}% with annual plan</p>
                      )}
                    </div>

                    <ul className="mt-4 space-y-2 text-[12px] text-[#6e6e73]">
                      {s.highlights.slice(0, 3).map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#1d8e3e] mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-black/5">
                    <Link
                      to="/subscribe/$serviceId"
                      params={{ serviceId: s.id }}
                      className="flex h-10 w-full items-center justify-center rounded-full bg-[#0071e3] text-[14px] font-semibold text-white transition hover:bg-[#0077ed]"
                    >
                      {s.trialDays > 0 ? 'Try It Free' : 'Subscribe'}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Manage subscriptions banner */}
        <section className="flex flex-col items-center justify-between gap-6 rounded-[20px] bg-white p-8 sm:flex-row shadow-sm border border-black/5">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-[#f5f5f7] text-[#0071e3]">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-[18px] font-semibold">Already subscribed to Pear services?</h3>
              <p className="text-[14px] text-[#6e6e73]">
                Change payment terms, switch between monthly and annual plans, or cancel anytime in your Pear Account.
              </p>
            </div>
          </div>
          <Link
            to="/account"
            search={{ tab: 'subscriptions' }}
            className="shrink-0 rounded-full bg-[#1d1d1f] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-black transition"
          >
            Manage Subscriptions
          </Link>
        </section>

        {/* Frequently Asked Questions */}
        <section className="rounded-[20px] bg-white p-8 md:p-10 shadow-sm border border-black/5">
          <div className="flex items-center gap-2 text-[#0071e3]">
            <HelpCircle className="h-5 w-5" />
            <h2 className="text-[20px] font-semibold text-[#1d1d1f]">Frequently Asked Questions</h2>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="font-semibold text-[15px]">How does the free trial work?</h4>
              <p className="mt-1.5 text-[14px] text-[#6e6e73] leading-relaxed">
                Eligible services come with a 7 to 30-day free trial for new subscribers. You will not be charged until
                the trial period finishes, and you can cancel anytime before it ends with zero penalty.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[15px]">Can I switch between monthly and annual billing?</h4>
              <p className="mt-1.5 text-[14px] text-[#6e6e73] leading-relaxed">
                Yes! You can change your payment term at any time in your Pear Account settings. Annual plans offer up to
                17% savings across all services.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[15px]">How does Family Sharing work?</h4>
              <p className="mt-1.5 text-[14px] text-[#6e6e73] leading-relaxed">
                With a Family or Premier plan, you can share access with up to five other family members. Each person
                uses their own personal Pear Account, so libraries and recommendations stay private.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[15px]">What payment methods are supported?</h4>
              <p className="mt-1.5 text-[14px] text-[#6e6e73] leading-relaxed">
                Pear accepts PearPay, major credit and debit cards (Visa, Mastercard, Amex), and Pear Account Balance.
              </p>
            </div>
          </div>
        </section>

        <FtuNotice className="mt-8" />
      </div>
    </div>
  )
}
