import { useEffect, useRef, type ReactNode } from 'react'
import type { Block, InlineLink, Section } from '@/content'
import { SmartLink } from './SmartLink'
import { cdn, cdnSet } from '@/lib/img'
import { isExternal } from '@/data/site'
import { PEARPHONE_11_COLOURS, PhoneColourPicker } from './PhoneColourPicker'

type Theme = 'light' | 'paper' | 'dark' | 'bg-dark' | 'bg-light'
type ImgBlock = Extract<Block, { type: 'img' }>

const isDarkTheme = (t: Theme) => t === 'dark' || t === 'bg-dark'

function themeFor(section: Section, index: number): Theme {
  if (section.bg) return section.bg.mean < 0.5 ? 'bg-dark' : 'bg-light'
  const imgs = section.blocks.filter((b): b is ImgBlock => b.type === 'img')
  if (imgs.length && imgs.every((i) => i.tone === 'dark')) return 'dark'
  if (imgs.some((i) => i.tone === 'light')) return 'light'
  return index % 2 ? 'paper' : 'light'
}

const themeClass: Record<Theme, string> = {
  light: 'bg-white text-[#1d1d1f]',
  paper: 'bg-[#f5f5f7] text-[#1d1d1f]',
  dark: 'bg-black text-[#f5f5f7]',
  'bg-dark': 'text-white',
  'bg-light': 'text-[#1d1d1f]',
}

/** Split a section into groups, one per image, so multi-product sections become card grids. */
function groupBlocks(blocks: Array<Block>): Array<Array<Block>> {
  const imgCount = blocks.filter((b) => b.type === 'img').length
  if (imgCount < 2) return [blocks]
  const imgFirst = blocks[0]?.type === 'img'
  const groups: Array<Array<Block>> = []
  let cur: Array<Block> = []
  for (const b of blocks) {
    if (imgFirst && b.type === 'img' && cur.length) {
      groups.push(cur)
      cur = []
    }
    cur.push(b)
    if (!imgFirst && b.type === 'img') {
      groups.push(cur)
      cur = []
    }
  }
  if (cur.length) {
    if (!imgFirst && groups.length && !cur.some((b) => b.type === 'img')) groups[groups.length - 1].push(...cur)
    else groups.push(cur)
  }
  return groups
}

function renderText(text: string, links?: Array<InlineLink>, dark?: boolean): ReactNode {
  if (!links?.length) return text
  const out: Array<ReactNode> = []
  let rest = text
  links.forEach((l, i) => {
    const at = l.text ? rest.indexOf(l.text) : -1
    if (at < 0) return
    out.push(rest.slice(0, at))
    out.push(
      <SmartLink key={i} href={l.href} className={`${dark ? 'text-[#2997ff]' : 'text-[#0066cc]'} hover:underline`}>
        {l.text}
      </SmartLink>,
    )
    rest = rest.slice(at + l.text.length)
  })
  out.push(rest)
  return out
}

const PRICE = /^(from |launch price: )?\$[\d,]+|^[\w& ]+ - \$[\d,]+$/i
const DATE = /^(january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2}[.,]? \d{4}$/i

function Img({ b, className = '', sizes = '(min-width: 1024px) 980px, 100vw' }: { b: ImgBlock; className?: string; sizes?: string }) {
  return (
    <img
      src={cdn(b.src, 1200)}
      srcSet={cdnSet(b.src, [480, 800, 1200, 1800])}
      sizes={sizes}
      width={b.w}
      height={b.h}
      alt={b.alt}
      loading="lazy"
      decoding="async"
      className={`h-auto object-contain ${b.tone === 'mixed' ? 'rounded-[22px]' : ''} ${className}`}
    />
  )
}

function Buttons({ items, dark }: { items: Array<Extract<Block, { type: 'button' }>>; dark: boolean }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {items.map((b, i) => {
        const isPrimary =
          (isExternal(b.href) && !b.href.startsWith('mailto:')) ||
          b.href.startsWith('/buy/') ||
          b.label === 'Buy' ||
          b.label === 'Pre-order' ||
          b.label === 'View Pricing'
        const cls = isPrimary
          ? 'bg-[#0071e3] text-white hover:bg-[#0077ed]'
          : dark
            ? 'border border-[#2997ff] text-[#2997ff] hover:bg-[#2997ff] hover:text-black'
            : 'border border-[#0071e3] text-[#0071e3] hover:bg-[#0071e3] hover:text-white'
        return (
          <SmartLink key={i} href={b.href} className={`rounded-full px-[22px] py-[11px] text-[17px] leading-none transition-colors ${cls}`}>
            {b.label}
          </SmartLink>
        )
      })}
    </div>
  )
}

/** Renders one group of blocks as a centered, Apple-style stack. */
function Stack({ blocks, dark, compact, hero }: { blocks: Array<Block>; dark: boolean; compact?: boolean; hero?: boolean }) {
  const nodes: Array<ReactNode> = []
  const hasHeading = blocks.some((b) => b.type === 'h')
  let seenTitle = false
  let lastWasTitle = false
  let seenText = false
  let i = 0
  while (i < blocks.length) {
    const b = blocks[i]
    const key = i
    if (b.type === 'button') {
      const run: Array<Extract<Block, { type: 'button' }>> = []
      while (i < blocks.length && blocks[i].type === 'button') run.push(blocks[i++] as Extract<Block, { type: 'button' }>)
      nodes.push(<Buttons key={key} items={run} dark={dark} />)
      lastWasTitle = false
      continue
    }
    i++
    if (b.type === 'img') {
      nodes.push(
        <Img
          key={key}
          b={b}
          className={`mx-auto w-auto max-w-full ${compact ? 'max-h-[300px]' : 'max-h-[620px]'} ${seenText ? 'mt-10' : 'mb-8'}`}
        />,
      )
      continue
    }
    if (b.type === 'embed') {
      nodes.push(
        <div key={key} className="mx-auto mt-8 aspect-video w-full max-w-4xl overflow-hidden rounded-[22px]">
          <iframe src={b.src} title="Embedded content" className="h-full w-full" allowFullScreen />
        </div>,
      )
      continue
    }
    seenText = true
    const text = renderText(b.text, b.links, dark)
    if (b.type === 'h') {
      if (!seenTitle) {
        seenTitle = true
        lastWasTitle = true
        const size = compact
          ? 'text-[28px] md:text-[32px]'
          : hero || b.size === 'xl'
            ? 'text-[40px] md:text-[64px]'
            : 'text-[32px] md:text-[48px]'
        nodes.push(
          <h2 key={key} className={`${size} leading-[1.08] font-semibold tracking-[-0.015em] text-balance`}>
            {text}
          </h2>,
        )
      } else if (lastWasTitle) {
        nodes.push(
          <p key={key} className={`mt-2 ${compact ? 'text-[19px]' : 'text-[21px] md:text-[28px]'} leading-tight font-semibold text-balance ${dark ? 'text-white/85' : 'text-[#1d1d1f]'}`}>
            {text}
          </p>,
        )
      } else {
        nodes.push(
          <h3 key={key} className={`mt-10 ${compact ? 'text-[24px]' : 'text-[28px] md:text-[40px]'} leading-[1.1] font-semibold tracking-tight text-balance ${dark ? 'text-white' : 'text-[#1d1d1f]'}`}>
            {text}
          </h3>,
        )
        lastWasTitle = true
      }
      continue
    }
    lastWasTitle = false
    if (b.type === 'h3') {
      nodes.push(
        <p key={key} className={`mx-auto mt-3 max-w-3xl text-[19px] md:text-[24px] leading-snug font-semibold ${dark ? 'text-[#a1a1a6]' : 'text-[#1d1d1f]'}`}>
          {text}
        </p>
      )
      continue
    }
    const t = b.text.trim()
    if (/^new$/i.test(t)) {
      nodes.push(
        <p key={key} className={`mt-2 text-[14px] font-semibold tracking-wide uppercase ${dark ? 'text-[#ff791b]' : 'text-[#bf4800]'}`}>
          New
        </p>,
      )
    } else if (PRICE.test(t) && t.length < 60) {
      nodes.push(
        <p key={key} className={`mt-3 text-[17px] md:text-[21px] font-semibold ${dark ? 'text-white/90' : 'text-[#1d1d1f]'}`}>
          {text}
        </p>,
      )
    } else if (DATE.test(t)) {
      nodes.push(
        <p key={key} className={`mt-2 text-[14px] font-semibold tracking-wide uppercase ${dark ? 'text-[#a1a1a6]' : 'text-[#6e6e73]'}`}>
          {text}
        </p>,
      )
    } else if (t.length <= 44 && !seenTitle && !hasHeading) {
      seenTitle = true
      lastWasTitle = true
      nodes.push(
        <h2 key={key} className={`${compact ? 'text-[28px] md:text-[32px]' : 'text-[40px] md:text-[56px]'} leading-[1.08] font-semibold tracking-[-0.015em] text-balance text-[#1d1d1f]`}>
          {text}
        </h2>,
      )
    } else if (t.length <= 44 && !seenTitle) {
      nodes.push(
        <p key={key} className={`mb-1 text-[19px] md:text-[24px] font-semibold ${dark ? 'text-white/80' : 'text-[#1d1d1f]'}`}>
          {text}
        </p>,
      )
    } else {
      const long = t.length > 160
      nodes.push(
        <p
          key={key}
          className={`mx-auto mt-4 max-w-[760px] ${long ? 'text-[17px] md:text-[19px] leading-[1.5]' : 'text-[19px] md:text-[21px] leading-snug'} ${
            dark ? 'text-[#d2d2d7]' : 'text-[#1d1d1f]'
          } ${compact ? '!text-[17px]' : ''}`}
        >
          {text}
        </p>,
      )
    }
  }
  return <>{nodes}</>
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.classList.add('in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

export function PageSection({ section, index, tile, hero }: { section: Section; index: number; tile?: boolean; hero?: boolean }) {
  const ref = useReveal<HTMLDivElement>()
  const theme = themeFor(section, index)
  const dark = isDarkTheme(theme)
  const groups = groupBlocks(section.blocks)
  const allImages = section.blocks.every((b) => b.type === 'img')
  const textless = (g: Array<Block>) => g.every((b) => b.type === 'img')
  const grid = !allImages && groups.length >= 2 && groups.filter((g) => !textless(g)).length >= 2
  const hasLightImg = section.blocks.some((b) => b.type === 'img' && b.tone === 'light')
  const cardBg = dark
    ? 'bg-[#1d1d1f]'
    : theme === 'paper' || hasLightImg
      ? 'bg-white shadow-[0_2px_16px_rgba(0,0,0,0.08)]'
      : 'bg-[#f5f5f7]'

  return (
    <section
      className={`relative overflow-hidden ${themeClass[theme]} ${
        tile ? 'flex min-h-[500px] flex-col justify-center px-6 py-14 md:min-h-[580px]' : hero ? 'px-6 pt-16 pb-16 md:pt-24' : 'px-6 py-16 md:py-24'
      }`}
    >
      {section.bg && (
        <>
          <img
            src={cdn(section.bg.src, 2000)}
            srcSet={cdnSet(section.bg.src, [800, 1400, 2000, 2800])}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className={`absolute inset-0 ${
              theme === 'bg-dark' ? 'bg-gradient-to-b from-black/20 via-black/45 to-black/70' : 'bg-gradient-to-b from-white/10 via-white/35 to-white/60'
            }`}
          />
        </>
      )}
      <div
        ref={ref}
        className={`reveal relative mx-auto max-w-[1080px] text-center ${theme === 'bg-dark' ? '[text-shadow:0_1px_12px_rgba(0,0,0,0.45)]' : ''}`}
      >
        {allImages ? (
          <div className={`grid items-center gap-5 ${section.blocks.length > 1 ? 'sm:grid-cols-2' : ''} ${section.blocks.length > 2 ? 'lg:grid-cols-3' : ''}`}>
            {section.blocks.map((b, i) => (
              <Img key={i} b={b as ImgBlock} className="mx-auto max-h-[620px] w-auto max-w-full" />
            ))}
          </div>
        ) : grid ? (
          <div className={`grid gap-5 ${groups.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
            {groups.map((g, i) =>
              textless(g) ? (
                <div key={i} className={`flex items-center justify-center rounded-[28px] p-8 ${cardBg}`}>
                  {g.map((b, j) => (
                    <Img key={j} b={b as ImgBlock} className="max-h-[320px] w-auto max-w-full" sizes="(min-width: 768px) 480px, 100vw" />
                  ))}
                </div>
              ) : (
                <div key={i} className={`flex flex-col items-center rounded-[28px] px-7 py-10 ${cardBg}`}>
                  <Stack blocks={g} dark={dark} compact />
                </div>
              ),
            )}
          </div>
        ) : (
          <Stack blocks={section.blocks} dark={dark} hero={hero} compact={tile} />
        )}
      </div>
    </section>
  )
}

export function PageSections({ sections, pageSlug: _pageSlug }: { sections: Array<Section>; pageSlug?: string }) {
  return (
    <>
      {sections.map((s, i) => {
        const isOrangeSection = s.blocks.some(
          (b) =>
            'text' in b &&
            typeof b.text === 'string' &&
            (b.text.toLowerCase().includes('orange, you special') ||
              b.text.toLowerCase().includes('orange you special')),
        )

        const isPearPhone11FinishesSection = s.blocks.some(
          (b) =>
            'text' in b &&
            typeof b.text === 'string' &&
            b.text.toLowerCase().includes('pearphone 11 in 5 stunning finishes'),
        )

        return (
          <div key={i}>
            <PageSection section={s} index={i} hero={i === 0} />
            {isOrangeSection && <PhoneColourPicker />}
            {isPearPhone11FinishesSection && (
              <PhoneColourPicker
                colours={PEARPHONE_11_COLOURS}
                modelName="PearPhone 11"
                eyebrow="Now in Lemon"
                heading="Five vibrant finishes."
                subtitle="Meet the newest addition to the PearPhone 11 lineup alongside Cloud Pink, Mint Green, Navy, and Space Grey."
                materials={['Aerospace-grade aluminum', 'Private Display', 'Forcefield glass']}
                initialId="lemon"
              />
            )}
          </div>
        )
      })}
    </>
  )
}
