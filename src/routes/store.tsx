import { Link, createFileRoute } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, Mail, Package, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { ProductCard } from '@/components/ProductCard'
import { SmartLink } from '@/components/SmartLink'
import { CONTACT_EMAIL, products, type CategoryId } from '@/data/site'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/store')({
  head: () => ({ meta: [{ title: 'Pear Store - Shop PearPhone, PearBook, PearPad and more' }] }),
  component: Store,
})

const categories: Array<{ id: CategoryId; label: string; title: string; accent: string; image: string }> = [
  { id: 'pear', label: 'Pear', title: 'Pear.', accent: 'Revolutionary personal computers.', image: '/img/pear/d7630c0f7ae7.png' },
  { id: 'phone', label: 'PearPhone', title: 'PearPhone.', accent: 'Powerfuly private. Endlessly personal.', image: '/img/pear/176712ed99f3.png' },
  { id: 'pad', label: 'PearPad', title: 'PearPad.', accent: 'Super. Power.', image: '/img/pear/93424071ff73.png' },
  { id: 'audio-home', label: 'Audio & Home', title: 'Audio & Home.', accent: 'Sound in colour.', image: '/assets/aistudio/Case_-_Group_f05c5bc7.png' },
  { id: 'accessories', label: 'Accessories', title: 'Accessories.', accent: 'Displays, trackers and more.', image: '/img/pear/ab36f1c0eacb.png' },
]

function Shelf({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 400, behavior: 'smooth' })
  return (
    <section className="py-10">
      <div className="mx-auto flex max-w-[1180px] items-end justify-between px-6">
        <h2 className="text-[24px] font-semibold md:text-[28px]">
          {title} <span className="text-[#6e6e73]">{accent}</span>
        </h2>
        <div className="hidden gap-2 md:flex">
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button aria-label="Scroll right" onClick={() => scroll(1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar mt-5 flex snap-x gap-5 overflow-x-auto px-6 pb-8 md:px-[max(1.5rem,calc((100vw-1180px)/2+1.5rem))]">
        {children}
      </div>
    </section>
  )
}

const help = [
  { icon: Package, t: 'Buy the newest Pear.', d: 'PearPhone 11 Pro, PearPhone 11, PearPhone Mini and PearBook Pro are available now.', href: '/buy/pearphone-11-pro', cta: 'Buy now' },
  { icon: Sparkles, t: 'Experience ChatNeo.', d: 'Helpful AI right where you need it, with pearOS 11.', href: '/pearos/chatneo', cta: 'Learn more' },
  { icon: Search, t: 'Identify your PearPhone.', d: 'Find out which model you have and see its specs.', href: '/phone/identify-your-pearphone', cta: 'Identify' },
  { icon: ShieldCheck, t: 'Set up your Pear.', d: 'Unbox, create a Pear ID and start using your Pear in minutes.', href: '/pear/setup-your-pear', cta: 'Get started' },
  { icon: Mail, t: 'Questions? Ask Pear.', d: 'Email the Pear team any time for help with an order.', href: `mailto:${CONTACT_EMAIL}`, cta: 'Contact us' },
]

function Store() {
  const latest = products.filter((p) => p.isNew)

  return (
    <div className="bg-[#f5f5f7] pb-16">
      <div className="mx-auto max-w-[1180px] px-6 pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h1 className="max-w-2xl text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
            Store. <span className="text-[#6e6e73]">The freshest way to buy the Pear products you love.</span>
          </h1>
          <div className="text-[13px] md:text-right">
            <p className="font-semibold">Need shopping help?</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0066cc] hover:underline">Ask Pear ›</a>
            <p className="mt-2 font-semibold">Ready to check out?</p>
            <a href="/bag" className="text-[#0066cc] hover:underline">
              View your bag ›
            </a>
          </div>
        </div>
      </div>

      {/* Category shelf */}
      <nav aria-label="Store categories" className="no-scrollbar mx-auto mt-12 flex max-w-[1180px] justify-start gap-10 overflow-x-auto px-6 md:justify-center">
        {categories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="group flex w-[120px] shrink-0 flex-col items-center text-center">
            <img src={cdn(c.image, 260)} alt="" className="h-[78px] w-[120px] object-contain transition group-hover:scale-105" />
            <span className="mt-3 text-[14px] font-semibold">{c.label}</span>
          </a>
        ))}
      </nav>

      <Shelf title="The latest." accent="Take a look at what’s new, right now.">
        {latest.map((p) => (
          <SmartLink
            key={p.id}
            href={p.href ?? p.buy!}
            className="group flex h-[480px] w-[320px] shrink-0 snap-start flex-col rounded-[18px] bg-white p-7 shadow-[2px_4px_12px_rgba(0,0,0,0.08)] transition hover:scale-[1.01] hover:shadow-[2px_4px_16px_rgba(0,0,0,0.16)]"
          >
            <p className="text-[12px] font-semibold text-[#bf4800]">NEW</p>
            <h3 className="text-[26px] font-semibold">{p.name}</h3>
            <p className="mt-1 text-[15px] text-[#1d1d1f]/80">{p.tagline}</p>
            <p className="mt-2 text-[14px]">{p.price ?? 'Buy now'}</p>
            <img src={cdn(p.image, 700)} alt={p.name} loading="lazy" className="mt-auto h-[240px] w-full object-contain transition group-hover:scale-[1.03]" />
          </SmartLink>
        ))}
      </Shelf>

      {categories.map((c) => (
        <section key={c.id} id={c.id} className="scroll-mt-16 py-10">
          <h2 className="mx-auto max-w-[1180px] px-6 text-[24px] font-semibold md:text-[28px]">
            {c.title} <span className="text-[#6e6e73]">{c.accent}</span>
          </h2>
          <div className="mx-auto mt-6 grid max-w-[1180px] gap-5 px-6 sm:grid-cols-2 lg:grid-cols-3">
            {products
              .filter((p) => p.category === c.id)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      ))}

      <Shelf title="Help is here." accent="Whenever and however you need it.">
        {help.map(({ icon: Icon, t, d, href, cta }) => (
          <div key={t} className="flex h-[260px] w-[300px] shrink-0 snap-start flex-col rounded-[18px] bg-white p-7 shadow-[2px_4px_12px_rgba(0,0,0,0.08)]">
            <Icon className="h-8 w-8 text-[#0071e3]" />
            <h3 className="mt-5 text-[22px] leading-tight font-semibold">{t}</h3>
            <p className="mt-2 text-[14px] text-[#6e6e73]">{d}</p>
            <SmartLink href={href} className="mt-auto text-[14px] text-[#0066cc] hover:underline">
              {cta} ›
            </SmartLink>
          </div>
        ))}
      </Shelf>

      <p className="mx-auto max-w-[1180px] px-6 text-[13px] text-[#6e6e73]">
        Pear is part of the Fictional Tech Universe (FTU): orders ship on screen only and nothing is ever charged. Looking for something else?{' '}
        <Link to="/support" className="text-[#0066cc] hover:underline">Visit Pear Support</Link>.
      </p>
    </div>
  )
}
