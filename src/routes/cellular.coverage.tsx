import { Link, createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { CellularSubnav } from '@/components/CellularSubnav'

export const Route = createFileRoute('/cellular/coverage')({
  head: () => ({
    meta: [
      { title: 'Coverage - Pear Cellular' },
      { name: 'description', content: 'Check 13G+, 14G, and 14G+ coverage on Pear Cellular.' },
    ],
  }),
  component: CoveragePage,
})

const regions = [
  { id: 'US', label: 'United States', tier: '14G+ / 14G / 13G+', detail: '14G+ in major metros, 14G nationwide.' },
  { id: 'CA', label: 'Canada', tier: '14G / 13G+', detail: '14G in urban corridors, 13G+ across regional routes.' },
  { id: 'GB', label: 'United Kingdom', tier: '14G+ / 14G', detail: '14G+ in London and major cities, 14G nationwide.' },
] as const

function CoveragePage() {
  const [region, setRegion] = useState<'US' | 'CA' | 'GB'>('US')
  const [postal, setPostal] = useState('')
  const [result, setResult] = useState<{ code: string; tier: string; note: string } | null>(null)

  const check = (e: FormEvent) => {
    e.preventDefault()
    const clean = postal.trim().toUpperCase()
    if (!clean) return
    const selected = regions.find((r) => r.id === region)!
    setResult({
      code: clean,
      tier: region === 'CA' ? '14G Ready' : '14G+ Ready',
      note: `${selected.label} · ${selected.detail}`,
    })
  }

  return (
    <div className="bg-white pb-24 text-[#1d1d1f]">
      <CellularSubnav />

      <header className="mx-auto max-w-[1180px] px-6 pt-14 pb-10">
        <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
          Coverage.
        </h1>
        <p className="mt-2 text-[19px] text-[#6e6e73]">Check Pear Cellular speeds where you live.</p>
      </header>

      <section className="mx-auto max-w-[1180px] px-6">
        <form onSubmit={check} className="rounded-[28px] bg-[#f5f5f7] p-8 md:p-10">
          <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)_auto]">
            <label className="block">
              <span className="sr-only">Country or region</span>
              <select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value as 'US' | 'CA' | 'GB')
                  setResult(null)
                }}
                className="h-12 w-full rounded-[12px] border border-[#d2d2d7] bg-white px-4 text-[15px] outline-none focus:border-[#0071e3]"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">ZIP or postal code</span>
              <input
                type="text"
                value={postal}
                onChange={(e) => setPostal(e.target.value)}
                placeholder="Enter ZIP or postal code"
                className="h-12 w-full rounded-[12px] border border-[#d2d2d7] bg-white px-4 text-[15px] outline-none focus:border-[#0071e3]"
              />
            </label>
            <button
              type="submit"
              className="h-12 whitespace-nowrap rounded-full bg-[#0071e3] px-7 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
            >
              Check
            </button>
          </div>

          {result && (
            <div className="mt-6 border-t border-black/10 pt-5">
              <p className="text-[19px] font-semibold">
                {result.code} — {result.tier}
              </p>
              <p className="mt-1 text-[14px] text-[#6e6e73]">{result.note}</p>
            </div>
          )}
        </form>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {regions.map((r) => (
            <article key={r.id} className="rounded-[24px] bg-[#f5f5f7] p-8">
              <h2 className="text-[22px] font-semibold tracking-tight">{r.label}</h2>
              <p className="mt-2 text-[15px] font-medium text-[#1d1d1f]">{r.tier}</p>
              <p className="mt-2 text-[14px] text-[#6e6e73]">{r.detail}</p>
            </article>
          ))}
        </div>

        <div className="mt-12">
          <Link to="/cellular/plans" className="text-[15px] text-[#0066cc] hover:underline">
            Explore Cellular plans ›
          </Link>
        </div>
      </section>
    </div>
  )
}
