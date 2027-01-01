import { Link, createFileRoute } from '@tanstack/react-router'
import { CheckCircle2, ShieldCheck, Truck } from 'lucide-react'
import { z } from 'zod'
import { displayName, getBuyProduct, imageFilterFor, imageFor, optionSummary, pearCarePlans, preorderInfo, usd } from '@/data/catalog'
import { linePrice, useBag } from '@/lib/bag'
import { cdn } from '@/lib/img'
import { FtuNotice } from '@/components/FtuNotice'

export const Route = createFileRoute('/bag')({
  validateSearch: z.object({ added: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Bag - Pear' }] }),
  component: BagPage,
})

function BagPage() {
  const { lines, subtotal, ready, setQuantity, remove } = useBag()
  const { added } = Route.useSearch()
  const addedProduct = added ? getBuyProduct(added) : undefined

  if (!ready) return <div className="min-h-[60vh]" />

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[980px] px-6 pt-20 pb-32 text-center">
        <h1 className="text-[40px] font-semibold tracking-tight md:text-[48px]">Your bag is empty.</h1>
        <p className="mt-3 text-[17px] text-[#6e6e73]">Free delivery on every order to the USA, Canada and UK.</p>
        <Link to="/store" className="mt-8 inline-block rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-[17px] text-white hover:bg-[#0077ed]">
          Continue Shopping
        </Link>
        <p className="mt-10 text-[14px]">
          Placed an order already?{' '}
          <Link to="/orders" className="text-[#0066cc] hover:underline">
            Check your order status ›
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[980px] px-6 pt-12 pb-24 md:pt-16">
      {addedProduct && (
        <div className="fade-in mb-8 flex items-center gap-3 rounded-[18px] bg-[#f5f5f7] px-5 py-4 text-[15px]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1d8e3e]" />
          <span>
            <span className="font-semibold">{addedProduct.name}</span> was added to your bag.
          </span>
          <Link to="/store" className="ml-auto shrink-0 text-[#0066cc] hover:underline">
            Continue shopping ›
          </Link>
        </div>
      )}
      <header className="border-b border-[#d2d2d7] pb-10 text-center">
        <h1 className="text-[32px] font-semibold tracking-tight md:text-[40px]">Your bag total is {usd(subtotal)}.</h1>
        <p className="mt-3 text-[17px]">Free delivery and free returns.</p>
        <Link to="/checkout" className="mt-8 inline-block min-w-[300px] rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-[17px] text-white hover:bg-[#0077ed]">
          Check Out
        </Link>
      </header>

      <ul>
        {lines.map((l) => {
          const p = getBuyProduct(l.productId)!
          const name = displayName(p, l.selection)
          const plan = pearCarePlans.find((x) => x.id === l.care)
          const preorder = preorderInfo(p, l.selection)
          return (
            <li key={l.key} className="grid grid-cols-[96px_minmax(0,1fr)] gap-6 border-b border-[#d2d2d7] py-10 md:grid-cols-[180px_minmax(0,1fr)] md:gap-10">
              <Link to="/buy/$productId" params={{ productId: p.id }} className="flex items-start justify-center">
                <img
                  src={cdn(imageFor(p, l.selection), 400)}
                  alt={name}
                  style={imageFilterFor(p, l.selection) ? { filter: imageFilterFor(p, l.selection) } : undefined}
                  className="max-h-[160px] w-auto object-contain mix-blend-multiply"
                />
              </Link>
              <div>
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div>
                    <h2 className="text-[21px] leading-tight font-semibold md:text-[24px]">{name}</h2>
                    {optionSummary(p, l.selection).length > 0 && <p className="mt-1 text-[14px] text-[#6e6e73]">{optionSummary(p, l.selection).join(' · ')}</p>}
                  </div>
                  <div className="flex items-start gap-6 md:gap-10">
                    <label className="flex items-center gap-1 text-[17px]">
                      <span className="sr-only">Quantity</span>
                      <select
                        value={l.quantity}
                        onChange={(e) => setQuantity(l.key, Number(e.target.value))}
                        className="cursor-pointer appearance-none bg-transparent pr-4 text-[17px] text-[#0066cc] outline-none"
                        style={{ backgroundImage: 'linear-gradient(45deg,transparent 50%,#0066cc 50%),linear-gradient(135deg,#0066cc 50%,transparent 50%)', backgroundPosition: 'right 5px top 55%, right 0 top 55%', backgroundSize: '5px 5px', backgroundRepeat: 'no-repeat' }}
                      >
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="text-right">
                      <p className="text-[21px] font-semibold md:text-[24px]">{usd(linePrice(l) * l.quantity)}</p>
                      <button onClick={() => remove(l.key)} className="mt-2 text-[17px] text-[#0066cc] hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
                {plan && (
                  <p className="mt-5 flex items-center gap-2 border-t border-[#d2d2d7] pt-5 text-[14px]">
                    <ShieldCheck className="h-4 w-4 text-[#6e6e73]" /> {plan.label} ({plan.term}) included
                  </p>
                )}
                {preorder.isPreorder ? (
                  <p className="mt-5 flex items-center gap-2 border-t border-[#d2d2d7] pt-5 text-[14px] text-[#0066cc]">
                    <Truck className="h-4 w-4 shrink-0" />
                    <span>Pre-order · Available for purchase {preorder.releaseDate ?? 'soon'}. Free delivery to the USA, Canada and UK.</span>
                  </p>
                ) : (
                  <p className="mt-5 flex items-center gap-2 border-t border-[#d2d2d7] pt-5 text-[14px]">
                    <Truck className="h-4 w-4 text-[#6e6e73]" /> Free delivery to the USA, Canada and UK
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="ml-auto max-w-[560px] pt-8">
        <dl className="space-y-2 text-[17px]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{usd(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd>FREE</dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-between border-t border-[#d2d2d7] pt-6 text-[24px] font-semibold">
          <span>Total</span>
          <span>{usd(subtotal)}</span>
        </div>
        <Link to="/checkout" className="mt-8 block rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-center text-[17px] text-white hover:bg-[#0077ed]">
          Check Out
        </Link>
        <FtuNotice compact className="mt-4 text-center" />
      </div>
    </div>
  )
}
