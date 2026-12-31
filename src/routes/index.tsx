import { createFileRoute } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { getPage, type Section } from '@/content'
import { PageSection } from '@/components/PageSections'
import { SmartLink } from '@/components/SmartLink'
import { products } from '@/data/site'
import { cdn, cdnSet } from '@/lib/img'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Pear' }] }),
  component: Home,
})

function Home() {
  const sections = getPage('')!.sections
  const ribbon = sections[0]
  const heroes = sections.slice(1, 8)
  const tiles = sections.slice(8)
  const ribbonText = ribbon.blocks.find((b) => b.type === 'h' || b.type === 'p')

  return (
    <div className="bg-white">
      {ribbonText && 'text' in ribbonText && (
        <div className="bg-[#f5f5f7] px-6 py-4 text-center text-[14px] text-[#1d1d1f]">
          {ribbonText.text}.{' '}
          <SmartLink href="/store" className="text-[#0066cc] hover:underline">
            Shop now ›
          </SmartLink>
        </div>
      )}

      <div className="space-y-3">
        {heroes.map((s, i) =>
          s.layout === 'poster' ? (
            <PosterHero key={i} section={s} />
          ) : s.layout === 'event' ? (
            <EventHero key={i} section={s} />
          ) : s.layout === 'cellular' ? (
            <CellularHero key={i} section={s} />
          ) : (
            <PageSection key={i} section={s} index={i + 1} hero />
          ),
        )}
      </div>

      <div className="grid gap-3 p-3 md:grid-cols-2">
        {tiles.map((s, i) => (
          <PageSection key={i} section={s} index={i} tile />
        ))}
      </div>

      <LatestShelf />
    </div>
  )
}

/** Full-bleed front hero artwork with visible headline and CTA button below the centerpiece. */
function PosterHero({ section }: { section: Section }) {
  const title = section.blocks.find((b) => b.type === 'h')
  const lines = section.blocks.filter((b) => b.type === 'p')
  const buttons = section.blocks.filter((b) => b.type === 'button')
  const bg = section.bg!
  return (
    <section className="relative min-h-[480px] w-full overflow-hidden bg-black sm:min-h-[540px] md:aspect-[16/9] md:min-h-0">
      <img
        src={cdn(bg.src, 2000)}
        srcSet={cdnSet(bg.src, [800, 1400, 2000, 2800])}
        sizes="100vw"
        alt={title && 'text' in title ? title.text : ''}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/85 via-black/45 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 px-6 pb-7 text-center md:pb-[3.5%]">
        {title && 'text' in title && (
          <h1 className="mx-auto max-w-[780px] text-[30px] leading-[1.08] font-semibold tracking-[-0.015em] text-balance text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)] sm:text-[38px] md:text-[50px] lg:text-[56px]">
            {title.text}
          </h1>
        )}
        {lines.map((b, i) => 'text' in b && (
          <p
            key={i}
            className="mx-auto mt-2 max-w-[680px] text-[16px] leading-[1.3] font-normal text-balance text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-[19px] md:mt-2.5 md:text-[24px]"
          >
            {b.text}
          </p>
        ))}
        {buttons.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:mt-5">
            {buttons.map((b, i) => b.type === 'button' && (
              <SmartLink
                key={i}
                href={b.href}
                className="rounded-full bg-[#0071e3] px-[22px] py-[10px] text-[15px] leading-none font-medium text-white shadow-sm transition-colors hover:bg-[#0077ed] sm:text-[17px] sm:py-[11px]"
              >
                {b.label}
              </SmartLink>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/** Full-bleed Pear Cellular promo banner matched to the PearPhone Mini hero scale. */
function CellularHero({ section }: { section: Section }) {
  const title = section.blocks.find((b) => b.type === 'h')
  const lines = section.blocks.filter((b) => b.type === 'p')
  const buttons = section.blocks.filter((b) => b.type === 'button')
  const bg = section.bg!
  return (
    <section className="relative overflow-hidden bg-[#1fbb2a] px-6 pt-12 pb-16 text-center text-[#0c230f] md:pt-16 md:pb-20">
      <div className="relative mx-auto max-w-[1160px]">
        <div className="relative mx-auto aspect-[16/7] w-full overflow-hidden">
          <img
            src={cdn(bg.src, 2000)}
            srcSet={cdnSet(bg.src, [800, 1400, 2000, 2800])}
            sizes="(min-width: 1160px) 1160px, 100vw"
            alt="Pear Cellular"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute top-1/2 left-1/2 h-auto w-full max-w-none origin-[47.42%_47.92%] -translate-x-[47.42%] -translate-y-[47.92%] scale-[1.5] select-none"
          />
        </div>
        <div className="relative mt-4 md:mt-6">
          {title && 'text' in title && (
            <h2 className="text-[40px] leading-[1.08] font-semibold tracking-tight md:text-[56px]">
              {title.text}
            </h2>
          )}
          {lines.map((b, i) => 'text' in b && (
            <p key={i} className="mx-auto mt-2 max-w-[680px] text-[19px] leading-[1.35] font-normal text-[#0c230f]/90 md:text-[24px]">
              {b.text}
            </p>
          ))}
          {buttons.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {buttons.map((b, i) => {
                if (b.type !== 'button') return null
                const isShop = b.label === 'Shop Phones'
                return (
                  <SmartLink
                    key={i}
                    href={b.href}
                    className={`rounded-full px-[22px] py-[11px] text-[17px] leading-none font-medium transition-colors ${
                      isShop
                        ? 'bg-[#0071e3] text-white hover:bg-[#0077ed]'
                        : 'border border-[#0071e3] bg-white text-[#0071e3] hover:bg-[#0071e3] hover:text-white'
                    }`}
                  >
                    {b.label}
                  </SmartLink>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/** Full-bleed event artwork with the title, invite and button set below the logo. */
function EventHero({ section }: { section: Section }) {
  const title = section.blocks.find((b) => b.type === 'h')
  const lines = section.blocks.filter((b) => b.type === 'p')
  const buttons = section.blocks.filter((b) => b.type === 'button')
  const bg = section.bg!
  return (
    <section className="relative h-[max(780px,calc(56.25vw+120px))] overflow-hidden bg-white">
      <img
        src={cdn(bg.src, 2000)}
        srcSet={cdnSet(bg.src, [800, 1400, 2000, 2800])}
        sizes="100vw"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 px-6 pb-6 text-center md:pb-[3%]">
        {title && 'text' in title && (
          <h2 className="bg-gradient-to-r from-[#ad1f5c] via-[#a07a8e] to-[#8fd3b4] bg-clip-text text-[40px] leading-[1.05] font-semibold tracking-tight text-transparent md:text-[56px]">
            {title.text}
          </h2>
        )}
        {lines.map((b, i) => 'text' in b && (
          <p key={i} className="mx-auto mt-2 max-w-[640px] text-[19px] text-[#ad1f5c] md:text-[24px]">
            {b.text}
          </p>
        ))}
        {buttons.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {buttons.map((b, i) => b.type === 'button' && (
              <SmartLink key={i} href={b.href} className="rounded-full bg-[#0071e3] px-[22px] py-[11px] text-[17px] leading-none text-white transition-colors hover:bg-[#0077ed]">
                {b.label}
              </SmartLink>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function LatestShelf() {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 400, behavior: 'smooth' })
  return (
    <section className="bg-[#f5f5f7] py-16">
      <div className="mx-auto flex max-w-[1180px] items-end justify-between px-6">
        <h2 className="text-[28px] font-semibold tracking-tight md:text-[40px]">
          The latest. <span className="text-[#6e6e73]">Take a look at what’s new from Pear.</span>
        </h2>
        <div className="hidden shrink-0 gap-2 md:flex">
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button aria-label="Scroll right" onClick={() => scroll(1)} className="grid h-9 w-9 place-items-center rounded-full bg-[#e8e8ed] hover:bg-[#dcdce1]">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar mt-8 flex snap-x gap-5 overflow-x-auto px-6 pb-6 md:px-[max(1.5rem,calc((100vw-1180px)/2+1.5rem))]">
        {products
          .filter((p) => p.buy)
          .map((p) => (
            <SmartLink
              key={p.id}
              href={p.href ?? p.buy!}
              className="group flex h-[440px] w-[300px] shrink-0 snap-start flex-col rounded-[18px] bg-white p-7 shadow-[2px_4px_12px_rgba(0,0,0,0.08)] transition hover:scale-[1.01] hover:shadow-[2px_4px_16px_rgba(0,0,0,0.16)]"
            >
              {p.isNew && <p className="text-[12px] font-semibold text-[#bf4800]">NEW</p>}
              <h3 className="text-[24px] font-semibold">{p.name}</h3>
              <p className="mt-1 text-[14px] text-[#1d1d1f]/80">{p.tagline}</p>
              {p.price && <p className="mt-2 text-[14px]">{p.price}</p>}
              <img src={cdn(p.image, 600)} alt={p.name} loading="lazy" className="mt-auto h-[220px] w-full object-contain transition group-hover:scale-[1.03]" />
            </SmartLink>
          ))}
      </div>
    </section>
  )
}
