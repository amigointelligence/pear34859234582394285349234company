import { Link, createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { Box, ChevronLeft, ChevronRight, CircleHelp, ExternalLink, Package, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { z } from 'zod'
import { Logo } from '@/components/Logo'
import { FtuNotice } from '@/components/FtuNotice'
import {
  activeGroups,
  buyAliases,
  displayName,
  fromPrice,
  getBuyProduct,
  imageFilterFor,
  imageFor,
  isComplete,
  optionSummary,
  pearCarePlans,
  pearCarePrice,
  preorderInfo,
  priceFor,
  priceWith,
  usd,
  type BuyProduct,
  type OptionGroup,
  type PearCareId,
  type Selection,
} from '@/data/catalog'
import { getCellularPlan } from '@/data/cellular'
import { useBag } from '@/lib/bag'
import { cdn, cdnSet } from '@/lib/img'
import { deliveryDate, fmtDate } from '@/lib/orderStatus'

export const Route = createFileRoute('/buy/$productId')({
  validateSearch: z.object({
    plan: z.enum(['lite', 'plus', 'max']).optional(),
  }),
  loader: ({ params }) => {
    const alias = buyAliases[params.productId]
    const product = getBuyProduct(alias?.id ?? params.productId)
    if (!product) throw notFound()
    return { productId: product.id, preset: alias?.preset ?? {} }
  },
  head: ({ loaderData }) => {
    const p = loaderData && getBuyProduct(loaderData.productId)
    return { meta: p ? [{ title: `${p.isPreorder ? 'Pre-order' : 'Buy'} ${p.name} - Pear` }, { name: 'description', content: `Choose your ${p.name} and get free delivery.` }] : [] }
  },
  component: BuyPage,
})

const isPreset = (product: BuyProduct, preset: Selection, planId?: 'lite' | 'plus' | 'max'): Selection => {
  const sel: Selection = { ...preset }
  for (const g of product.groups) if (g.options.length === 1) sel[g.id] = g.options[0].id
  if (planId && product.groups.some((g) => g.id === 'plan' && g.options.some((o) => o.id === planId))) {
    if (product.groups.some((g) => g.id === 'carrier' && g.options.some((o) => o.id === 'pear-cellular'))) {
      sel.carrier = 'pear-cellular'
    }
    sel.plan = planId
  }
  return sel
}

function BuyPage() {
  const { productId, preset } = Route.useLoaderData()
  const { plan: initialPlan } = Route.useSearch()
  const product = getBuyProduct(productId)!
  const [selection, setSelection] = useState<Selection>(() => isPreset(product, preset, initialPlan))
  const [care, setCare] = useState<PearCareId | 'none' | undefined>(product.care ? undefined : 'none')
  const [slide, setSlide] = useState(0)
  const { add } = useBag()
  const navigate = useNavigate()

  // Reset when moving between products or incoming plan changes
  useEffect(() => {
    setSelection(isPreset(product, preset, initialPlan))
    setCare(product.care ? undefined : 'none')
    setSlide(0)
  }, [productId, initialPlan])

  const visibleGroups = useMemo(() => activeGroups(product, selection), [product, selection])
  const complete = isComplete(product, selection) && care !== undefined
  const unit = priceFor(product, selection) + pearCarePrice(care)
  const name = displayName(product, selection)
  const preorder = useMemo(() => preorderInfo(product, selection), [product, selection])
  const releaseDate = preorder.releaseDate ?? 'November 30'
  const hasCarrierGroup = product.groups.some((g) => g.id === 'carrier')
  const activePlan = (!hasCarrierGroup || selection.carrier === 'pear-cellular') ? getCellularPlan(selection.plan) : undefined
  const activeImageFilter = imageFilterFor(product, selection)

  // Gallery: the image for the current choice first, then the rest
  const gallery = useMemo(() => {
    const main = imageFor(product, selection)
    return [main, ...product.gallery.filter((g) => g !== main)]
  }, [product, selection])
  useEffect(() => setSlide(0), [gallery[0]])

  const choose = (g: OptionGroup, id: string) =>
    setSelection((s) => {
      const next: Selection = { ...s, [g.id]: id }
      if (g.id === 'carrier' && id !== 'pear-cellular') delete next.plan
      return next
    })

  // Steps unlock one at a time, like a premium configurator
  const firstOpen = visibleGroups.findIndex((g) => !selection[g.id])
  const unlocked = (i: number) => firstOpen === -1 || i <= firstOpen

  const summaryRef = useRef<HTMLDivElement>(null)
  const [showBar, setShowBar] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const el = summaryRef.current
      setShowBar(window.scrollY > 500 && (!el || el.getBoundingClientRect().top > window.innerHeight))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const addToBag = () => {
    if (!complete) return
    add({ productId: product.id, selection, care: care === 'none' ? undefined : care })
    navigate({ to: '/bag', search: { added: product.id } })
  }

  const arrival = fmtDate(deliveryDate(new Date(), 'standard'))

  return (
    <div className="bg-white pb-28">
      {/* Product sub-nav */}
      <div className="sticky top-11 z-30 border-b border-black/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-[1024px] items-center justify-between px-5">
          <span className="text-[19px] font-semibold tracking-tight md:text-[21px]">{product.name}</span>
          {product.learnMore && (
            <Link to={product.learnMore} className="text-[12px] text-[#0066cc] hover:underline">
              Learn more about {product.name} ›
            </Link>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-5 pt-10 md:pt-14">
        {product.isNew && <p className="text-[17px] font-semibold text-[#bf4800]">New</p>}
        <h1 className="text-[32px] leading-[1.1] font-semibold tracking-tight md:text-[48px]">
          {preorder.isPreorder ? `Pre-order ${name}` : `Buy ${name}`}
        </h1>
        {preorder.isPreorder && (
          <p className="mt-1 text-[17px] font-medium text-[#0066cc]">
            Available for pre-order now. Purchase starting {releaseDate}.
          </p>
        )}
        <p className="mt-2 text-[17px] text-[#1d1d1f]">
          {isComplete(product, selection) ? usd(priceFor(product, selection)) : `From ${usd(fromPrice(product))}`}
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          {/* Gallery */}
          <div className="lg:sticky lg:top-[120px] lg:self-start">
            <div className="relative overflow-hidden rounded-[28px] bg-[#f5f5f7]">
              <div className="flex aspect-[4/3.4] items-center justify-center p-8 md:p-14">
                <img
                  key={gallery[slide]}
                  src={cdn(gallery[slide], 1200)}
                  srcSet={cdnSet(gallery[slide], [600, 900, 1200, 1600])}
                  sizes="(min-width: 1024px) 700px, 100vw"
                  alt={`${name}${selection.colour ? ` in ${product.groups.find((g) => g.id === 'colour')?.options.find((o) => o.id === selection.colour)?.label}` : ''}`}
                  style={activeImageFilter ? { filter: activeImageFilter } : undefined}
                  className="fade-in max-h-full max-w-full object-contain mix-blend-multiply transition-[filter] duration-300"
                />
              </div>
              {gallery.length > 1 && (
                <>
                  <button
                    aria-label="Previous image"
                    onClick={() => setSlide((s) => (s - 1 + gallery.length) % gallery.length)}
                    className="absolute top-1/2 left-4 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/[0.08] text-[#1d1d1f] backdrop-blur hover:bg-black/[0.14]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    aria-label="Next image"
                    onClick={() => setSlide((s) => (s + 1) % gallery.length)}
                    className="absolute top-1/2 right-4 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/[0.08] text-[#1d1d1f] backdrop-blur hover:bg-black/[0.14]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Product images">
                {gallery.map((g, i) => (
                  <button
                    key={g}
                    role="tab"
                    aria-selected={i === slide}
                    aria-label={`Image ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-[#1d1d1f]' : 'w-2 bg-[#d2d2d7] hover:bg-[#86868b]'}`}
                  />
                ))}
              </div>
            )}
            <ul className="mt-8 hidden gap-6 text-[12px] text-[#1d1d1f] md:flex md:justify-center">
              <li className="flex items-center gap-2"><Truck className="h-5 w-5 text-[#6e6e73]" /> Free delivery</li>
              <li className="flex items-center gap-2"><Package className="h-5 w-5 text-[#6e6e73]" /> Ships to the USA, Canada and UK</li>
              {product.care && (
                <li className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-[#6e6e73]" /> PearCare available</li>
              )}
            </ul>
          </div>

          {/* Steps */}
          <div className="space-y-14">
            {product.groups.length === 0 && (
              <div>
                <h2 className="text-[24px] leading-tight font-semibold">{product.name}</h2>
                <p className="mt-2 text-[17px] text-[#6e6e73]">{product.tagline}</p>
              </div>
            )}
            {visibleGroups.map((g, i) => (
              <Step key={g.id} group={g} disabled={!unlocked(i)} value={selection[g.id]} onChoose={(id) => choose(g, id)} priceOf={(id) => priceWith(product, selection, g, id)} />
            ))}

            {product.care && (
              <section className={`transition-opacity ${firstOpen === -1 ? '' : 'pointer-events-none opacity-40'}`} aria-disabled={firstOpen !== -1}>
                <h2 className="text-[24px] leading-tight font-semibold">
                  PearCare. <span className="text-[#6e6e73]">Protect your new {name}.</span>
                </h2>
                <div className="mt-5 space-y-3">
                  {pearCarePlans.map((p) => (
                    <OptionCard key={p.id} selected={care === p.id} onClick={() => setCare(p.id)} disabled={firstOpen !== -1}>
                      <span className="flex items-start justify-between gap-4">
                        <span className="flex items-start gap-3">
                          <Logo className="mt-0.5 h-5 w-5" />
                          <span>
                            <span className="block text-[17px] font-semibold">{p.label}</span>
                            <span className="block text-[14px] text-[#6e6e73]">{p.term}. {p.detail}</span>
                          </span>
                        </span>
                        <span className="shrink-0 text-[14px]">{usd(p.price)}</span>
                      </span>
                    </OptionCard>
                  ))}
                  <OptionCard selected={care === 'none'} onClick={() => setCare('none')} disabled={firstOpen !== -1}>
                    <span className="flex items-center justify-between gap-4">
                      <span>
                        <span className="block text-[17px] font-semibold">No PearCare coverage</span>
                        <span className="block text-[14px] text-[#6e6e73]">Includes 1-year limited warranty.</span>
                      </span>
                      <span className="shrink-0 text-[14px]">$0.00</span>
                    </span>
                  </OptionCard>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
                  <Link to="/pearcare" className="text-[#0066cc] hover:underline">
                    Learn more about PearCare ›
                  </Link>
                  <Link to="/buy/pearcare" search={{ target: 'existing' }} className="text-[#0066cc] hover:underline">
                    Add PearCare to an existing device ›
                  </Link>
                </div>
              </section>
            )}

            {product.inBox && (
              <section>
                <h2 className="text-[24px] leading-tight font-semibold">
                  What’s in the box. <span className="text-[#6e6e73]">Everything you need to get started.</span>
                </h2>
                <ul className="mt-5 space-y-2 rounded-[18px] bg-[#f5f5f7] p-6 text-[15px]">
                  {product.inBox.map((x) => (
                    <li key={x} className="flex items-center gap-3">
                      <Box className="h-4 w-4 text-[#6e6e73]" /> {x}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        {/* Summary */}
        <div ref={summaryRef} className="mt-20 rounded-[28px] bg-[#f5f5f7] p-8 md:p-12">
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex items-center justify-center">
              <img
                src={cdn(gallery[0], 800)}
                alt=""
                style={activeImageFilter ? { filter: activeImageFilter } : undefined}
                className="max-h-[300px] w-auto object-contain mix-blend-multiply transition-[filter] duration-300"
              />
            </div>
            <div>
              <h2 className="text-[28px] leading-tight font-semibold tracking-tight md:text-[40px]">
                Your new {name}.<br />
                <span className="text-[#6e6e73]">Just the way you want it.</span>
              </h2>
              {complete && optionSummary(product, selection).length > 0 && (
                <p className="mt-4 text-[15px] text-[#1d1d1f]">{optionSummary(product, selection).join(' · ')}</p>
              )}
              {care && care !== 'none' && (
                <p className="mt-1 text-[15px]">
                  {pearCarePlans.find((p) => p.id === care)?.label} ({usd(pearCarePrice(care))})
                </p>
              )}
              <p className="mt-6 text-[28px] font-semibold tabular-nums">{usd(unit)}</p>
              {activePlan && (
                <p className="mt-1 text-[14px] text-[#6e6e73] tabular-nums">
                  + {activePlan.priceLabel}/mo · Pear Cellular {activePlan.name} ({activePlan.network})
                </p>
              )}
              <div className="mt-6 space-y-3 text-[14px]">
                {preorder.isPreorder ? (
                  <>
                    <p className="flex items-start gap-3">
                      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#0066cc]" />
                      <span>
                        <span className="font-semibold text-[#1d1d1f]">Pre-order:</span> Order today — ships starting {releaseDate}. Free standard delivery.
                      </span>
                    </p>
                    <p className="flex items-start gap-3">
                      <Package className="mt-0.5 h-5 w-5 shrink-0 text-[#6e6e73]" />
                      <span>Purchase starting {releaseDate} in the USA, Canada and UK.</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="flex items-start gap-3">
                      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#6e6e73]" />
                      <span>
                        <span className="font-semibold">Delivery:</span> Order today, delivers by {arrival}. Free standard delivery.
                      </span>
                    </p>
                    <p className="flex items-start gap-3">
                      <Package className="mt-0.5 h-5 w-5 shrink-0 text-[#6e6e73]" />
                      <span>Available in the USA, Canada and UK.</span>
                    </p>
                  </>
                )}
              </div>
              <button
                onClick={addToBag}
                disabled={!complete}
                className="mt-8 w-full rounded-[12px] bg-[#0071e3] px-6 py-4 text-[17px] text-white transition-colors hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:bg-[#0071e3]/40 md:w-auto md:min-w-[280px]"
              >
                {preorder.isPreorder ? 'Pre-order' : 'Add to Bag'}
              </button>
              {!complete && <p className="mt-3 text-[12px] text-[#6e6e73]">Make a selection for every option above to continue.</p>}
            </div>
          </div>
        </div>
        <FtuNotice compact className="mt-6 text-center" />
      </div>

      {/* Sticky price bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/85 backdrop-blur-xl transition-transform duration-300 ${showBar ? 'translate-y-0' : 'translate-y-full'}`}
        aria-hidden={!showBar}
      >
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-5 py-3">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold">{name}</p>
            <p className="truncate text-[12px] text-[#6e6e73]">
              {usd(unit)}
              {optionSummary(product, selection).length ? ` · ${optionSummary(product, selection).join(' · ')}` : ''}
            </p>
          </div>
          <button
            onClick={() => {
              if (complete) {
                addToBag()
              } else {
                summaryRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
            }}
            tabIndex={showBar ? 0 : -1}
            className="shrink-0 rounded-full bg-[#0071e3] px-5 py-2 text-[14px] text-white hover:bg-[#0077ed]"
          >
            {complete ? (preorder.isPreorder ? 'Pre-order' : 'Add to Bag') : 'Review'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Step({ group: g, disabled, value, onChoose, priceOf }: { group: OptionGroup; disabled: boolean; value?: string; onChoose: (id: string) => void; priceOf: (id: string) => number }) {
  const priced = g.id === 'storage' || g.id === 'memory' || g.options.some((o) => o.price != null)
  const isColour = g.id === 'colour'
  const chosen = g.options.find((o) => o.id === value)
  return (
    <section className={`transition-opacity ${disabled ? 'pointer-events-none opacity-40' : ''}`} aria-disabled={disabled}>
      <h2 className="text-[24px] leading-tight font-semibold">
        {g.title} <span className="text-[#6e6e73]">{g.subtitle}</span>
      </h2>
      {isColour ? (
        <div className="mt-5">
          <p className="text-[17px]">
            Colour <span className="text-[#6e6e73]">– {chosen?.label ?? 'Choose a colour'}</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-3" role="radiogroup" aria-label="Colour">
            {g.options.map((o) => (
              <button
                key={o.id}
                role="radio"
                aria-checked={value === o.id}
                aria-label={o.isPreorder ? `${o.label} (Pre-order)` : o.label}
                title={o.isPreorder ? `${o.label} – Pre-order, available ${o.releaseDate ?? 'soon'}` : o.label}
                disabled={disabled}
                onClick={() => onChoose(o.id)}
                className={`grid h-11 w-11 place-items-center rounded-full transition ${value === o.id ? 'ring-2 ring-[#0071e3] ring-offset-2' : 'hover:ring-2 hover:ring-[#86868b] hover:ring-offset-2'}`}
              >
                <span className="block h-9 w-9 rounded-full shadow-[inset_0_-2px_4px_rgba(0,0,0,0.18),inset_0_2px_3px_rgba(255,255,255,0.5)]" style={{ background: o.swatch }} />
              </button>
            ))}
          </div>
          {chosen?.isPreorder ? (
            <p className="mt-3 text-[13px] font-medium text-[#0066cc]">
              Pre-order now. {chosen.label} becomes available for purchase {chosen.releaseDate ?? 'soon'}.
            </p>
          ) : g.options.some((o) => o.isPreorder) ? (
            <p className="mt-3 text-[13px] text-[#6e6e73]">
              {g.options.filter((o) => o.isPreorder).map((o) => `${o.label} is available for pre-order (purchase starting ${o.releaseDate ?? 'soon'}).`).join(' ')} All other colours are available now.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 space-y-3" role="radiogroup" aria-label={g.title.replace('.', '')}>
          {g.options.map((o) => (
            <OptionCard key={o.id} selected={value === o.id} onClick={() => onChoose(o.id)} disabled={disabled}>
              <span className="flex items-center justify-between gap-4">
                <span>
                  <span className="block text-[17px] font-semibold">{o.label}</span>
                  {o.detail && <span className="mt-0.5 block text-[14px] text-[#6e6e73]">{o.detail}</span>}
                  {o.link && (
                    <a
                      href={o.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 inline-flex items-center gap-1 text-[13px] text-[#0066cc] hover:underline"
                    >
                      {o.link.label} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </span>
                {priced && (
                  <span className="shrink-0 text-right text-[14px]">
                    {usd(priceOf(o.id))}
                    {!!o.upcharge && <span className="block text-[12px] text-[#6e6e73]">+{usd(o.upcharge)}</span>}
                  </span>
                )}
              </span>
            </OptionCard>
          ))}
        </div>
      )}
      {g.footnote && (
        <p className="mt-3 text-[13px] text-[#6e6e73]">{g.footnote}</p>
      )}
      {g.help && (
        <details className="group mt-5 rounded-[18px] bg-[#f5f5f7] px-5 py-4 text-[14px]">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-[#1d1d1f]">
            <CircleHelp className="h-4 w-4 text-[#6e6e73]" />
            {g.help.title}
            <span className="ml-auto shrink-0 whitespace-nowrap text-[#0066cc] group-open:hidden">Learn more +</span>
            <span className="ml-auto hidden shrink-0 whitespace-nowrap text-[#0066cc] group-open:inline">Close –</span>
          </summary>
          <p className="mt-3 text-[#6e6e73]">{g.help.body}</p>
        </details>
      )}
    </section>
  )
}

function OptionCard({ selected, onClick, disabled, children }: { selected: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`block w-full rounded-[12px] border bg-white px-5 py-4 text-left transition ${
        selected ? 'border-[#0071e3] shadow-[0_0_0_1px_#0071e3]' : 'border-[#d2d2d7] hover:border-[#86868b]'
      }`}
    >
      {children}
    </button>
  )
}
