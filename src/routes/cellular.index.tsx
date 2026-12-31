import { Link, createFileRoute } from '@tanstack/react-router'
import { Signal } from 'lucide-react'
import { CellularSubnav } from '@/components/CellularSubnav'
import { cellularPlans, cellularPhoneIds, cellularQuickBar } from '@/data/cellular'
import { products } from '@/data/site'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/cellular/')({
  head: () => ({
    meta: [
      { title: 'Pear Cellular - Pear' },
      { name: 'description', content: 'Shop PearPhone 11 Pro, PearPhone 11, PearPhone Mini, oPhone 14 Pro, oPhone 14, Banana 13 Pro, Banana 13, and Pear Cellular plans.' },
    ],
  }),
  component: CellularHome,
})

function CellularHome() {
  const phones = cellularPhoneIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      {/* Heading */}
      <header className="mx-auto max-w-[1180px] px-6 pt-12 pb-6 md:pt-16">
        <h1 className="text-[44px] leading-[1.06] font-semibold tracking-[-0.02em] md:text-[64px]">
          Cellular.
        </h1>
      </header>

      {/* Primary device & plans bar */}
      <section aria-label="Devices and plans" className="mx-auto max-w-[1180px] px-6 pb-12">
        <div className="grid grid-cols-2 gap-4 rounded-[28px] bg-[#f5f5f7] p-6 sm:grid-cols-4 md:gap-6 md:p-8">
          {cellularQuickBar.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              className="group flex flex-col items-center rounded-[20px] bg-white px-4 py-6 text-center transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            >
              <div className="flex h-[84px] w-full items-center justify-center">
                {item.kind === 'plans' ? (
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7] text-[#1d1d1f] transition-colors group-hover:bg-[#0071e3] group-hover:text-white">
                    <Signal className="h-8 w-8" strokeWidth={1.75} />
                  </span>
                ) : (
                  <img
                    src={cdn(item.image, 320)}
                    alt={item.deviceName}
                    className="h-full w-auto max-w-[110px] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <span className="mt-4 whitespace-nowrap text-[16px] font-semibold text-[#1d1d1f]">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore phones bar */}
      <section aria-label="Phones" className="mx-auto max-w-[1180px] px-6 pb-16">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-[28px] font-semibold tracking-tight md:text-[34px]">Phones.</h2>
          <Link to="/cellular/phones" className="shrink-0 whitespace-nowrap text-[15px] text-[#0066cc] hover:underline">
            Shop all ›
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-5">
          {phones.map((phone) => (
            <article
              key={phone.id}
              className="flex w-full flex-col items-center rounded-[24px] bg-[#f5f5f7] px-7 pt-9 pb-8 text-center sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
            >
              <div className="flex h-[220px] w-full items-center justify-center">
                <img
                  src={cdn(phone.image, 600)}
                  alt={phone.name}
                  loading="lazy"
                  className="max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                />
              </div>
              <h3 className="mt-6 text-[24px] font-semibold tracking-tight">{phone.name}</h3>
              <p className="mt-1 text-[15px] text-[#6e6e73] tabular-nums">{phone.price}</p>
              <div className="mt-6 flex items-center gap-5">
                <Link
                  to="/buy/$productId"
                  params={{ productId: phone.id }}
                  className="whitespace-nowrap rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                >
                  Buy
                </Link>
                {phone.href && (
                  <Link
                    to={phone.href}
                    className="whitespace-nowrap text-[14px] text-[#0066cc] hover:underline"
                  >
                    Learn more ›
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Plans bar */}
      <section aria-label="Cellular plans" className="bg-[#f5f5f7] py-16 md:py-20">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="text-[28px] font-semibold tracking-tight md:text-[34px]">Plans.</h2>
            <Link to="/cellular/plans" className="shrink-0 whitespace-nowrap text-[15px] text-[#0066cc] hover:underline">
              Compare plans ›
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {cellularPlans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col justify-between rounded-[24px] bg-white p-8"
              >
                <div>
                  <p className="text-[13px] font-semibold text-[#6e6e73]">{plan.network}</p>
                  <h3 className="mt-1 text-[32px] leading-tight font-semibold tracking-tight">{plan.name}</h3>
                  <p className="mt-4 text-[28px] font-semibold tracking-tight tabular-nums">
                    {plan.priceLabel}
                    <span className="text-[15px] font-normal text-[#6e6e73]">/Month</span>
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-6">
                  <span className="text-[13px] text-[#6e6e73]">{plan.roaming}</span>
                  <Link
                    to="/cellular/phones"
                    search={{ plan: plan.id }}
                    className="shrink-0 whitespace-nowrap rounded-full bg-[#0071e3] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                  >
                    Buy
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
