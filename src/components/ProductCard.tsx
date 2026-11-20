import { SmartLink } from './SmartLink'
import type { Product } from '@/data/site'
import { cdn } from '@/lib/img'

/** Apple-style product card: name, tagline, price, image and Buy / Learn more actions. */
export function ProductCard({ product: p }: { product: Product }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] bg-white px-7 pt-10 pb-8 text-center shadow-[2px_4px_12px_rgba(0,0,0,0.06)]">
      <img src={cdn(p.image, 700)} alt={p.name} loading="lazy" className="h-[220px] w-full object-contain" />
      {p.isNew && <p className="mt-6 text-[12px] font-semibold tracking-wide text-[#bf4800] uppercase">New</p>}
      <h3 className={`${p.isNew ? 'mt-1' : 'mt-6'} text-[24px] font-semibold tracking-tight`}>{p.name}</h3>
      <p className="mt-1 text-[15px] text-[#1d1d1f]/80">{p.tagline}</p>
      <p className="mt-3 min-h-[1.5em] text-[15px]">{p.price ?? (p.buy ? 'Buy now' : '')}</p>
      {p.availability && <p className="mt-1 text-[12px] text-[#6e6e73]">{p.availability}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {p.buy && (
          <SmartLink href={p.buy} className="rounded-full bg-[#0071e3] px-4 py-2 text-[14px] text-white transition-colors hover:bg-[#0077ed]">
            {p.buyLabel ?? 'Buy'}
          </SmartLink>
        )}
        {p.href && (
          <SmartLink href={p.href} className="text-[14px] text-[#0066cc] hover:underline">
            Learn more ›
          </SmartLink>
        )}
      </div>
    </div>
  )
}
