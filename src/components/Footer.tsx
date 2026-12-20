import { Link } from '@tanstack/react-router'
import { SmartLink } from './SmartLink'
import { CONTACT_EMAIL, nav } from '@/data/site'

const extra = [
  {
    title: 'More from Pear',
    links: [
      { label: 'About Pear', href: '/about-pear' },
      { label: 'Events', href: '/events' },
      { label: 'Contact', href: `mailto:${CONTACT_EMAIL}` },
      { label: 'Newsroom', href: '/newsroom' },
    ],
  },
  {
    title: 'Managment',
    links: [{ label: 'Prosessing Architecture', href: '/prosessing-architecture' }],
  },
  {
    title: 'Pear Store',
    links: [
      { label: 'Shop the Store', href: '/store' },
      { label: 'Bag', href: '/bag' },
      { label: 'Order Status', href: '/orders' },
      { label: 'Pear Account', href: '/account' },
      { label: 'PearCare', href: '/pearcare' },
      { label: 'Setup your Pear', href: '/pear/setup-your-pear' },
      { label: 'Support', href: '/support' },
    ],
  },
]

const shop = nav
  .filter((n) => ['pear', 'pad', 'phone', 'audio-home', 'pearos', 'accessories'].includes(n.id))
  .map((n) => ({
    title: n.label,
    links:
      n.id === 'pearos'
        ? [...n.groups![0].links, { label: 'Developer', href: '/pearos/developer' }]
        : n.groups![0].links,
  }))

export function Footer() {
  const columns = [...shop, ...extra]
  return (
    <footer className="bg-[#f5f5f7] text-[12px] text-[#6e6e73]">
      <div className="mx-auto max-w-[1024px] px-5 pt-5 pb-10">
        <p className="border-b border-black/10 pb-4 leading-relaxed">
          Pear is part of the Fictional Tech Universe (FTU). It's a fictional technology company in the FTU and is not a real company.
          Products, Pear Accounts, orders and deliveries are all pretend. You're never charged and nothing is shipped.
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 sm:grid-cols-3 lg:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-2.5 font-semibold text-[#1d1d1f]">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <SmartLink href={l.href} className="hover:underline">
                      {l.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p>
          More ways to shop: visit the <SmartLink href="/store" className="text-[#0066cc] underline">Pear Store</SmartLink> or{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0066cc] underline">email Pear</a>.
        </p>
        <div className="mt-4 flex flex-col justify-between gap-2 border-t border-black/10 pt-4 md:flex-row">
          <span>Copyright © {new Date().getFullYear()} Pear Inc. All rights reserved.</span>
          <span className="flex gap-4">
            <SmartLink href="/about-pear" className="hover:underline">About Pear</SmartLink>
            <Link to="/support" className="hover:underline">Support</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
