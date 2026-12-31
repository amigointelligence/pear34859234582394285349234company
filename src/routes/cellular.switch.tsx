import { Link, createFileRoute } from '@tanstack/react-router'
import { CellularSubnav } from '@/components/CellularSubnav'

export const Route = createFileRoute('/cellular/switch')({
  head: () => ({
    meta: [
      { title: 'Switch & Activate - Pear Cellular' },
      { name: 'description', content: 'Switch to Pear Cellular in three simple steps.' },
    ],
  }),
  component: SwitchPage,
})

const steps = [
  { num: '01', title: 'Choose a phone', body: 'Select PearPhone 11 Pro, PearPhone 11, PearPhone Mini, oPhone 14 Pro, oPhone 14, Banana 13 Pro, or Banana 13.' },
  { num: '02', title: 'Pick a plan', body: 'Add Lite ($9.99/mo), Plus ($15.99/mo), or Max ($30.99/mo).' },
  { num: '03', title: 'Activate in minutes', body: 'Connect instantly with eSIM or slide in your nano-SIM.' },
]

function SwitchPage() {
  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      <header className="mx-auto max-w-[1180px] px-6 pt-14 pb-10">
        <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
          Switch &amp; Activate.
        </h1>
        <p className="mt-2 text-[19px] text-[#6e6e73]">Move to Pear Cellular in three steps.</p>
      </header>

      <section className="mx-auto max-w-[1180px] px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <article key={s.num} className="rounded-[24px] bg-[#f5f5f7] p-8">
              <p className="text-[13px] font-semibold text-[#6e6e73] tabular-nums">{s.num}</p>
              <h2 className="mt-3 text-[24px] font-semibold tracking-tight">{s.title}</h2>
              <p className="mt-2 text-[15px] text-[#6e6e73]">{s.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Link
            to="/cellular/phones"
            className="whitespace-nowrap rounded-full bg-[#0071e3] px-7 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
          >
            Shop All Phones
          </Link>
          <Link to="/cellular/plans" className="whitespace-nowrap text-[15px] text-[#0066cc] hover:underline">
            View plans ›
          </Link>
        </div>
      </section>
    </div>
  )
}
