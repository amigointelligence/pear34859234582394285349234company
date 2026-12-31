import { Link, createFileRoute } from '@tanstack/react-router'
import { CellularSubnav } from '@/components/CellularSubnav'
import { cellularPlans } from '@/data/cellular'

export const Route = createFileRoute('/cellular/plans')({
  head: () => ({
    meta: [
      { title: 'Shop Plans - Pear Cellular' },
      { name: 'description', content: 'Lite, Plus, and Max cellular plans on Pear Cellular.' },
    ],
  }),
  component: CellularPlansPage,
})

function CellularPlansPage() {
  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      <header className="mx-auto max-w-[1180px] px-6 pt-14 pb-10">
        <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
          Shop Plans.
        </h1>
        <p className="mt-2 text-[19px] text-[#6e6e73]">Three simple plans. No contracts.</p>
      </header>

      <section className="mx-auto max-w-[1180px] px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          {cellularPlans.map((plan) => (
            <article
              key={plan.id}
              className={`flex flex-col rounded-[28px] p-9 ${
                plan.featured ? 'bg-[#1d1d1f] text-white' : 'bg-[#f5f5f7] text-[#1d1d1f]'
              }`}
            >
              <p className={`text-[13px] font-semibold ${plan.featured ? 'text-[#a1a1a6]' : 'text-[#6e6e73]'}`}>
                {plan.network}
              </p>
              <h2 className="mt-1 text-[34px] leading-tight font-semibold tracking-tight">{plan.name}</h2>
              <p className={`mt-2 text-[15px] ${plan.featured ? 'text-[#d2d2d7]' : 'text-[#6e6e73]'}`}>
                {plan.tagline}
              </p>

              <p className="mt-8 text-[34px] font-semibold tracking-tight tabular-nums">
                {plan.priceLabel}
                <span className={`text-[15px] font-normal ${plan.featured ? 'text-[#a1a1a6]' : 'text-[#6e6e73]'}`}>
                  /Month
                </span>
              </p>

              <ul
                className={`mt-8 space-y-3 border-t pt-6 text-[14px] ${
                  plan.featured ? 'border-white/15 text-[#f5f5f7]' : 'border-black/10 text-[#1d1d1f]'
                }`}
              >
                <li>{plan.data}</li>
                <li>{plan.hotspot}</li>
                <li>{plan.roaming}</li>
              </ul>

              <Link
                to="/cellular/phones"
                search={{ plan: plan.id }}
                className="mt-9 inline-block w-full rounded-full bg-[#0071e3] px-6 py-3 text-center text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
              >
                Buy
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="compare" className="scroll-mt-24 border-t border-black/10 pt-16">
        <div className="mx-auto max-w-[1180px] px-6">
          <h2 className="text-[28px] font-semibold tracking-tight md:text-[34px]">Compare plans.</h2>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="py-4 pr-6 font-medium text-[#6e6e73]">Feature</th>
                  {cellularPlans.map((p) => (
                    <th key={p.id} className="px-4 py-4 font-semibold">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">Network</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 font-medium">
                      {p.network}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">Monthly price</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 font-medium tabular-nums">
                      {p.priceLabel}/Month
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">Data</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 text-[#1d1d1f]">
                      {p.data}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">Hotspot</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 text-[#1d1d1f]">
                      {p.hotspot}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">Roaming</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 text-[#1d1d1f]">
                      {p.roaming}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6 text-[#6e6e73]">SIM</td>
                  {cellularPlans.map((p) => (
                    <td key={p.id} className="px-4 py-4 text-[#1d1d1f]">
                      eSIM or nano-SIM
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
