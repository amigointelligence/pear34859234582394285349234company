import { createFileRoute } from '@tanstack/react-router'
import { SmartLink } from '@/components/SmartLink'
import { CONTACT_EMAIL } from '@/data/site'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/support')({
  head: () => ({ meta: [{ title: 'Pear Support' }] }),
  component: Support,
})

const devices = [
  { label: 'PearPhone', href: '/phone/explore-pearphone', image: '/img/pear/176712ed99f3.png' },
  { label: 'Pear', href: '/pear/explore-all-pear', image: '/img/pear/d7630c0f7ae7.png' },
  { label: 'PearPad', href: '/pad', image: '/img/pear/93424071ff73.png' },
  { label: 'pearOS', href: '/pearos', image: '/img/pear/b4a6e69526d1.png' },
  { label: 'ChatNeo', href: '/pearos/chatneo', image: '/img/pear/3ebea92d1e1e.png' },
  { label: 'PearTag', href: '/accessories/peartag', image: '/img/pear/ab36f1c0eacb.png' },
]

const topics = [
  { t: 'Set up your Pear', d: 'Unbox your computer, create a Pear ID and begin using your Pear.', href: '/pear/setup-your-pear' },
  { t: 'Identify your PearPhone', d: 'Compare PearPhone 11 Pro, PearPhone 11, PearPhone Mini and PearPhone X specs.', href: '/phone/identify-your-pearphone' },
  { t: 'Order Status', d: 'Track your Pear order and delivery with your order number.', href: '/orders' },
  { t: 'Contact Pear', d: `Email the Pear team at ${CONTACT_EMAIL}.`, href: `mailto:${CONTACT_EMAIL}` },
]

function Support() {
  return (
    <div>
      <section className="px-6 pt-16 pb-12 text-center md:pt-24">
        <h1 className="text-[48px] font-semibold tracking-tight md:text-[80px]">Pear Support</h1>
        <div className="mx-auto mt-14 grid max-w-[980px] grid-cols-3 gap-8 md:grid-cols-6">
          {devices.map((d) => (
            <SmartLink key={d.label} href={d.href} className="group flex flex-col items-center text-[14px] font-semibold text-[#1d1d1f] hover:text-[#0066cc]">
              <img src={cdn(d.image, 240)} alt="" className="h-[80px] w-[100px] object-contain transition group-hover:scale-105" />
              <span className="mt-3">{d.label}</span>
            </SmartLink>
          ))}
        </div>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-16 md:py-20">
        <h2 className="mx-auto max-w-[980px] text-[32px] font-semibold tracking-tight md:text-[40px]">Popular topics</h2>
        <div className="mx-auto mt-8 grid max-w-[980px] gap-5 md:grid-cols-2">
          {topics.map((x) => (
            <SmartLink key={x.t} href={x.href} className="rounded-[22px] bg-white p-8 transition hover:shadow-[2px_4px_16px_rgba(0,0,0,0.1)]">
              <h3 className="text-[21px] font-semibold">{x.t}</h3>
              <p className="mt-2 text-[15px] text-[#6e6e73]">{x.d}</p>
              <p className="mt-4 text-[15px] text-[#0066cc]">Learn more ›</p>
            </SmartLink>
          ))}
        </div>
      </section>

      <section className="px-6 py-16 text-center md:py-20">
        <h2 className="text-[32px] font-semibold tracking-tight md:text-[40px]">Get support from Pear.</h2>
        <p className="mx-auto mt-3 max-w-xl text-[19px] text-[#6e6e73]">Have a question about a product or an order? The Pear team is here to help.</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-8 inline-block rounded-full bg-[#0071e3] px-6 py-3 text-[17px] text-white hover:bg-[#0077ed]">
          Email Pear
        </a>
      </section>
    </div>
  )
}
