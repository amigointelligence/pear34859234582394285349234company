import { Link, createFileRoute } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { CellularSubnav } from '@/components/CellularSubnav'
import { CONTACT_EMAIL } from '@/data/site'

export const Route = createFileRoute('/cellular/support')({
  head: () => ({
    meta: [
      { title: 'Cellular Support - Pear' },
      { name: 'description', content: 'Quick answers about Pear Cellular plans, SIMs, and devices.' },
    ],
  }),
  component: CellularSupportPage,
})

const faqs = [
  {
    q: 'Which plans are available on Pear Cellular?',
    a: 'Lite (13G+ at $9.99/Month), Plus (14G at $15.99/Month), and Max (14G+ at $30.99/Month).',
  },
  {
    q: 'Can I change my plan later?',
    a: 'Yes. Switch between Lite, Plus, and Max anytime with no contract or cancellation fee.',
  },
  {
    q: 'Do you support eSIM and physical SIM cards?',
    a: 'Every phone on Pear Cellular supports both digital eSIM and physical nano-SIM.',
  },
  {
    q: 'Which phones work on Pear Cellular?',
    a: 'PearPhone 11 Pro, PearPhone 11, PearPhone Mini, oPhone 14 Pro, oPhone 14 Pro Max, oPhone 14, Banana 13 Pro (6.3-inch and 6.9-inch), Banana 13, and Banana 13 mini are supported at launch.',
  },
]

function CellularSupportPage() {
  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      <header className="mx-auto max-w-[1180px] px-6 pt-14 pb-10">
        <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
          Cellular Support.
        </h1>
        <p className="mt-2 text-[19px] text-[#6e6e73]">Answers for plans, activation, and devices.</p>
      </header>

      <section className="mx-auto max-w-[820px] px-6">
        <div className="divide-y divide-black/10 border-t border-b border-black/10">
          {faqs.map((item) => (
            <details key={item.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold text-[#1d1d1f]">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[#6e6e73] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-[#6e6e73]">{item.a}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6 text-[15px]">
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0066cc] hover:underline">
            Email Pear Cellular ›
          </a>
          <Link to="/cellular" className="text-[#0066cc] hover:underline">
            Back to Cellular ›
          </Link>
        </div>
      </section>
    </div>
  )
}
