import { ChevronLeft, ChevronRight, ShoppingBag, Signal } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import type { Section } from '@/content'
import { PageSections } from './PageSections'
import { ProductCard } from './ProductCard'
import { SmartLink } from './SmartLink'
import type { Product } from '@/data/site'
import { cdn } from '@/lib/img'

const container = 'mx-auto max-w-[1180px] px-6'
/** Left inset that lines carousels up with the page container while letting them bleed to the edge. */
const bleed = 'px-6 md:px-[max(1.5rem,calc((100vw-1180px)/2+1.5rem))]'

export interface ExploreExtraLink {
  label: string
  href: string
  icon?: 'bag' | 'plans'
}

/**
 * Category "Explore" page: a large left-aligned title, a strip of product previews,
 * a carousel of landscape product cards, a comparison grid and the page's remaining content.
 */
export function ExploreLayout({
  title,
  tagline,
  items,
  extras = [],
  sections = [],
  showLineup = true,
  footer,
}: {
  title: string
  tagline?: string
  items: Array<Product>
  extras?: Array<ExploreExtraLink>
  sections?: Array<Section>
  showLineup?: boolean
  footer?: ReactNode
}) {
  return (
    <div className="bg-white">
      <header className={`${container} pt-14 pb-6 md:pt-20`}>
        <h1 className="text-[56px] leading-[1.05] font-semibold tracking-[-0.015em] md:text-[80px]">{title}</h1>
        {tagline && <p className="mt-2 max-w-[640px] text-[21px] font-semibold text-[#6e6e73] md:text-[24px]">{tagline}</p>}
      </header>

      <PreviewStrip items={items} extras={extras} />

      <Carousel heading={<>Get to know {title}.</>} label={`${title} models`}>
        {items.map((p) => (
          <LandscapeCard key={p.id} product={p} />
        ))}
      </Carousel>

      {showLineup && items.length > 1 && (
        <section className="bg-[#f5f5f7] py-16 md:py-20">
          <h2 className={`${container} text-[32px] font-semibold tracking-tight md:text-[48px]`}>Explore the lineup.</h2>
          <div className={`${container} mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3`}>
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {sections.length > 0 && <PageSections sections={sections} />}
      {footer}
    </div>
  )
}

/** Horizontal row of small product thumbnails, like a category's quick-jump nav. */
function PreviewStrip({ items, extras }: { items: Array<Product>; extras: Array<ExploreExtraLink> }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 320, behavior: 'smooth' })
  return (
    <nav aria-label="Products" className="relative">
      <div ref={ref} className={`no-scrollbar flex gap-2 overflow-x-auto pt-6 pb-10 ${bleed}`}>
        {items.map((p) => (
          <SmartLink
            key={p.id}
            href={p.href ?? p.buy ?? '/store'}
            className="group flex w-[118px] shrink-0 flex-col items-center text-center"
          >
            <img src={cdn(p.image, 200)} alt="" loading="lazy" className="h-[64px] w-[96px] object-contain transition group-hover:scale-[1.06]" />
            <span className="mt-3 text-[14px] leading-tight font-medium text-[#1d1d1f] group-hover:text-[#0066cc]">{p.name}</span>
            {p.isNew && <span className="mt-0.5 text-[12px] text-[#bf4800]">New</span>}
          </SmartLink>
        ))}
        {extras.map((x) => {
          const Icon = x.icon === 'plans' ? Signal : ShoppingBag
          return (
            <SmartLink key={x.href} href={x.href} className="group flex w-[118px] shrink-0 flex-col items-center text-center">
              <span className="grid h-[64px] w-[64px] place-items-center rounded-full bg-[#f5f5f7] transition group-hover:scale-[1.06]">
                <Icon className="h-7 w-7 text-[#1d1d1f]" strokeWidth={1.5} />
              </span>
              <span className="mt-3 text-[14px] leading-tight font-medium text-[#1d1d1f] group-hover:text-[#0066cc]">{x.label}</span>
            </SmartLink>
          )
        })}
      </div>
      {items.length + extras.length > 8 && (
        <button
          aria-label="Scroll products"
          onClick={() => scroll(1)}
          className="absolute top-[38px] right-2 hidden h-9 w-9 place-items-center rounded-full bg-white/90 shadow md:grid"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </nav>
  )
}

function Carousel({ heading, label, children }: { heading: ReactNode; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => {
    const el = ref.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    el.scrollBy({ left: d * ((card?.offsetWidth ?? 900) + 20), behavior: 'smooth' })
  }
  return (
    <section aria-label={label} className="pb-16">
      <h2 className={`${container} text-[32px] font-semibold tracking-tight md:text-[48px]`}>{heading}</h2>
      <div ref={ref} className={`no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 ${bleed}`}>
        {children}
      </div>
      <div className={`${container} flex justify-end gap-3`}>
        <button aria-label="Previous" onClick={() => scroll(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button aria-label="Next" onClick={() => scroll(1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  )
}

/** Wide card: name and tagline on the left, actions on the right, product image filling the bottom. */
function LandscapeCard({ product: p }: { product: Product }) {
  return (
    <article className="flex w-[86vw] max-w-[1130px] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] bg-[#f5f5f7] md:w-[min(1130px,calc(100vw-9rem))]">
      <div className="flex flex-col gap-6 px-8 pt-10 md:flex-row md:items-start md:justify-between md:px-12 md:pt-12">
        <div>
          {p.isNew && <p className="text-[14px] font-semibold text-[#bf4800]">New</p>}
          <h3 className="text-[36px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">{p.name}</h3>
          <p className="mt-1 text-[19px] text-[#1d1d1f] md:text-[24px]">{p.tagline}</p>
          {p.price && <p className="mt-2 text-[15px] text-[#6e6e73]">{p.price}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-6 md:pt-3">
          {p.href && (
            <SmartLink href={p.href} className="rounded-full bg-[#0071e3] px-6 py-3 text-[17px] leading-none text-white transition-colors hover:bg-[#0077ed]">
              Learn more
            </SmartLink>
          )}
          {p.buy && (
            <SmartLink
              href={p.buy}
              className={
                p.href
                  ? 'text-[17px] text-[#0066cc] hover:underline'
                  : 'rounded-full bg-[#0071e3] px-6 py-3 text-[17px] leading-none text-white transition-colors hover:bg-[#0077ed]'
              }
            >
              {p.buyLabel ?? 'Buy'}
              {p.href ? ' ›' : ''}
            </SmartLink>
          )}
        </div>
      </div>
      <div className="flex flex-1 items-end justify-center px-8 pt-8 pb-10">
        <img
          src={cdn(p.image, 1200)}
          alt={p.name}
          loading="lazy"
          decoding="async"
          className="h-[260px] w-full object-contain mix-blend-multiply md:h-[420px]"
        />
      </div>
    </article>
  )
}
