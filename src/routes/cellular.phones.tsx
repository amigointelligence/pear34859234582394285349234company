import { Link, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { CellularSubnav } from '@/components/CellularSubnav'
import { cellularPhoneIds, getCellularPlan } from '@/data/cellular'
import { products } from '@/data/site'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/cellular/phones')({
  validateSearch: z.object({
    plan: z.enum(['lite', 'plus', 'max']).optional(),
  }),
  head: () => ({
    meta: [
      { title: 'Shop All Phones - Pear Cellular' },
      { name: 'description', content: 'Choose PearPhone 11 Pro, PearPhone 11, PearPhone Mini, oPhone 14 Pro, oPhone 14, Banana 13 Pro, or Banana 13 on Pear Cellular.' },
    ],
  }),
  component: CellularPhonesPage,
})

function CellularPhonesPage() {
  const { plan: planId } = Route.useSearch()
  const selectedPlan = getCellularPlan(planId)
  const phones = cellularPhoneIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      <header className="mx-auto max-w-[1180px] px-6 pt-14 pb-10">
        <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
          Shop All Phones.
        </h1>
        {selectedPlan ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[16px] text-[#6e6e73]">
            <span>
              Plan selected: <strong className="font-semibold text-[#1d1d1f]">{selectedPlan.name}</strong> · {selectedPlan.network} ·{' '}
              <span className="tabular-nums">{selectedPlan.priceLabel}/Month</span>
            </span>
            <Link to="/cellular/phones" className="text-[14px] text-[#0066cc] hover:underline">
              Clear
            </Link>
          </div>
        ) : (
          <p className="mt-2 text-[19px] text-[#6e6e73]">Pick a device to configure.</p>
        )}
      </header>

      <section className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-wrap justify-center gap-6">
          {phones.map((phone) => (
            <article
              key={phone.id}
              className="flex w-full flex-col items-center rounded-[28px] bg-[#f5f5f7] px-8 pt-10 pb-9 text-center sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              <div className="flex h-[250px] w-full items-center justify-center">
                <img
                  src={cdn(phone.image, 700)}
                  alt={phone.name}
                  className="max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                />
              </div>
              <h2 className="mt-7 text-[26px] font-semibold tracking-tight">{phone.name}</h2>
              <p className="mt-1 text-[15px] text-[#6e6e73]">{phone.tagline}</p>
              <p className="mt-3 text-[16px] font-medium tabular-nums">{phone.price}</p>
              <div className="mt-6 flex items-center gap-5">
                <Link
                  to="/buy/$productId"
                  params={{ productId: phone.id }}
                  search={selectedPlan ? { plan: selectedPlan.id } : {}}
                  className="whitespace-nowrap rounded-full bg-[#0071e3] px-6 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                >
                  {selectedPlan ? `Buy with ${selectedPlan.name}` : 'Buy'}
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
    </div>
  )
}
