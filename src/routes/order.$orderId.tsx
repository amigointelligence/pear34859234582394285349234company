import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Check, CheckCircle2, Package, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { z } from 'zod'
import { deliveryMethods, shippingCountries, usd } from '@/data/catalog'
import { cdn } from '@/lib/img'
import { getOrder } from '@/lib/orders'
import { currentStage, deliveryDate, fmtDate, fmtDateTime, stagesFor, trackingNumber } from '@/lib/orderStatus'

export const Route = createFileRoute('/order/$orderId')({
  validateSearch: z.object({ placed: z.boolean().optional() }),
  loader: async ({ params }) => {
    if (!/^P\d{10}$/i.test(params.orderId)) throw notFound()
    let order = await getOrder({ data: { id: params.orderId } }).catch(() => null)
    if (!order && typeof window !== 'undefined') {
      try {
        const local = JSON.parse(localStorage.getItem('lumen-orders') || '[]')
        const found = local.find((o: any) => o.id === params.orderId)
        if (found) {
          order = {
            id: found.id,
            email: found.email,
            shipping: {
              firstName: found.shipping?.firstName ?? '',
              lastName: found.shipping?.lastName ?? '',
              city: found.shipping?.city ?? '',
              region: found.shipping?.region ?? '',
              country: found.shipping?.country ?? 'US',
            },
            items: found.items,
            deliveryMethod: found.deliveryMethod,
            paymentMethod: found.paymentMethod,
            subtotal: found.subtotal,
            shippingCost: found.shippingCost,
            total: found.total,
            createdAt: found.createdAt,
          }
        }
      } catch {
        /* Ignore storage parse errors */
      }
    }
    if (!order) throw notFound()
    return order
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `Order ${loaderData.id} - Pear` : 'Order - Pear' }, { name: 'robots', content: 'noindex' }] }),
  component: OrderPage,
})

function useNow(ms: number) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

function OrderPage() {
  const order = Route.useLoaderData()
  const { placed } = Route.useSearch()
  const now = useNow(15000)
  const stages = stagesFor(order.createdAt, order.deliveryMethod, now)
  const current = currentStage(stages)
  const method = deliveryMethods.find((d) => d.id === order.deliveryMethod)
  const arrives = deliveryDate(new Date(order.createdAt), order.deliveryMethod)
  const country = shippingCountries.find((c) => c.id === order.shipping.country)?.label
  const progress = stages.filter((s) => s.done).length - 1

  return (
    <div className="bg-white pb-24">
      <div className="mx-auto max-w-[980px] px-6 pt-14 md:pt-20">
        {placed ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1d8e3e]" />
            <h1 className="mt-4 text-[32px] font-semibold tracking-tight md:text-[48px]">Thank you for your order.</h1>
            <p className="mt-3 text-[17px] text-[#6e6e73]">
              We’ll send delivery updates to {order.email}. Your order number is <span className="font-semibold text-[#1d1d1f]">{order.id}</span>.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-[14px] text-[#6e6e73]">Order {order.id}</p>
            <h1 className="mt-1 text-[32px] font-semibold tracking-tight md:text-[48px]">{current.id === 'delivered' ? 'Delivered.' : current.label + '.'}</h1>
            <p className="mt-2 text-[17px] text-[#6e6e73]">Placed {fmtDateTime(new Date(order.createdAt))}</p>
          </div>
        )}

        {/* Shipment card */}
        <section className="mt-12 rounded-[28px] bg-[#f5f5f7] p-6 md:p-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[14px] font-semibold text-[#6e6e73]">{current.id === 'delivered' ? 'Delivered' : 'Arrives'}</p>
              <p className="text-[28px] font-semibold tracking-tight md:text-[32px]">{fmtDate(arrives)}</p>
              <p className="mt-1 text-[14px] text-[#6e6e73]">
                {method?.label} to {order.shipping.firstName} {order.shipping.lastName}, {order.shipping.city}, {order.shipping.region}, {country}
              </p>
            </div>
            <div className="text-[14px] md:text-right">
              <p className="text-[#6e6e73]">Pear Delivery tracking number</p>
              <p className="font-mono text-[15px] font-semibold">{trackingNumber(order.id)}</p>
            </div>
          </div>

          <ol className="relative mt-10 grid gap-6 md:grid-cols-5 md:gap-0">
            <div aria-hidden className="absolute top-[15px] right-[10%] left-[10%] hidden h-[3px] rounded bg-[#d2d2d7] md:block">
              <div className="h-full rounded bg-[#0071e3] transition-all duration-700" style={{ width: `${(progress / (stages.length - 1)) * 100}%` }} />
            </div>
            {stages.map((s) => (
              <li key={s.id} className="relative flex items-start gap-4 md:flex-col md:items-center md:text-center">
                <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ${s.done ? 'bg-[#0071e3] text-white' : 'border-2 border-[#d2d2d7] bg-white text-transparent'}`}>
                  {s.id === 'shipped' || s.id === 'out' ? <Truck className="h-4 w-4" /> : s.id === 'delivered' ? <Package className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                </span>
                <span className="md:mt-3">
                  <span className={`block text-[15px] font-semibold ${s.done ? '' : 'text-[#86868b]'}`}>{s.label}</span>
                  <span className="block text-[12px] text-[#6e6e73]">{s.done ? fmtDateTime(s.at) : `Expected ${fmtDate(s.at)}`}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[14px] text-[#1d1d1f]">{current.detail}</p>
        </section>

        {/* Items */}
        <section className="mt-12">
          <h2 className="text-[24px] font-semibold">Items in this order</h2>
          <ul className="mt-4 divide-y divide-[#d2d2d7] border-y border-[#d2d2d7]">
            {order.items.map((i, n) => (
              <li key={n} className="flex items-center gap-6 py-6">
                <img src={cdn(i.image, 240)} alt="" className="h-20 w-20 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-semibold">{i.name}</p>
                  {i.summary.length > 0 && <p className="text-[14px] text-[#6e6e73]">{i.summary.join(' · ')}</p>}
                  <p className="text-[14px] text-[#6e6e73]">Qty {i.quantity}</p>
                </div>
                <p className="text-[17px]">{usd(i.unitPrice * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-6 max-w-[420px] space-y-2 text-[15px]">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{usd(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{order.shippingCost ? usd(order.shippingCost) : 'FREE'}</dd>
            </div>
            <div className="flex justify-between border-t border-[#d2d2d7] pt-3 text-[19px] font-semibold">
              <dt>Total</dt>
              <dd>{usd(order.total)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-right text-[12px] text-[#86868b]">Fictional Tech Universe (FTU) order. Nothing was charged or shipped.</p>
        </section>

        <div className="mt-14 flex flex-wrap justify-center gap-4">
          <Link to="/store" className="rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-[17px] text-white hover:bg-[#0077ed]">
            Continue Shopping
          </Link>
          <Link to="/orders" className="rounded-[12px] border border-[#0071e3] px-8 py-3.5 text-[17px] text-[#0071e3] hover:bg-[#0071e3] hover:text-white">
            Order Status
          </Link>
        </div>
      </div>
    </div>
  )
}
