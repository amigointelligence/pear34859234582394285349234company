import { Link, useRouterState } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, CircleUserRound, Search, ShoppingBag, X, ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Logo } from './Logo'
import { SmartLink } from './SmartLink'
import { useBag } from '@/lib/bag'
import { useIdentity } from '@/lib/identity'
import { nav, pageTitles, products, type NavItem } from '@/data/site'

type Panel = { kind: 'menu'; id: string } | { kind: 'search' } | null

function searchIndex() {
  const seen = new Set<string>()
  const items: Array<{ label: string; href: string; hint: string }> = []
  for (const p of products) {
    const href = p.href ?? p.buy!
    items.push({ label: p.name, href, hint: p.price ?? p.tagline })
    seen.add(href)
  }
  for (const [slug, title] of Object.entries(pageTitles)) {
    const href = `/${slug}`
    if (!seen.has(href)) items.push({ label: title, href, hint: 'Page' })
  }
  items.push({ label: 'Store', href: '/store', hint: 'Shop all products' })
  items.push({ label: 'Support', href: '/support', hint: 'Help and contact' })
  return items
}

const quickLinks = [
  { label: 'Shop the Latest', href: '/store' },
  { label: 'PearPhone 11 Pro', href: '/phone/pearphone-11-pro' },
  { label: 'PearBook Pro', href: '/pear/pearbook-pro' },
  { label: 'ChatNeo', href: '/pearos/chatneo' },
  { label: 'Identify your PearPhone', href: '/phone/identify-your-pearphone' },
]

function MenuPanel({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const hasGroups = item.groups && item.groups.length > 0
  return (
    <div className="mx-auto flex min-h-[300px] max-w-[1024px] gap-16 px-5 pt-10 pb-16">
      {hasGroups ? (
        item.groups!.map((g, gi) => (
          <div key={g.title} className="menu-col" style={{ animationDelay: `${gi * 40}ms` }}>
            <h3 className="mb-3 text-[12px] text-[#6e6e73]">{g.title}</h3>
            <ul className={g.primary ? 'space-y-2.5' : 'space-y-2'}>
              {g.links.map((l) => (
                <li key={l.label}>
                  <SmartLink
                    href={l.href}
                    onClick={onNavigate}
                    className={
                      g.primary
                        ? 'text-[24px] leading-tight font-semibold text-[#1d1d1f] hover:text-[#0066cc]'
                        : 'text-[12px] font-semibold text-[#333336] hover:text-[#0066cc]'
                    }
                  >
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <div className="w-full" aria-hidden="true" />
      )}
    </div>
  )
}

function SearchPanel({ onNavigate }: { onNavigate: () => void }) {
  const [q, setQ] = useState('')
  const index = useMemo(searchIndex, [])
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => inputRef.current?.focus(), [])
  const s = q.trim().toLowerCase()
  const results = s ? index.filter((i) => i.label.toLowerCase().includes(s)).slice(0, 8) : []

  return (
    <div className="mx-auto max-w-[680px] px-5 pt-8 pb-14">
      <label className="flex items-center gap-3">
        <Search className="h-6 w-6 text-[#6e6e73]" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search pear.com"
          aria-label="Search the Pear site"
          className="w-full bg-transparent text-[24px] font-semibold text-[#1d1d1f] outline-none placeholder:text-[#86868b]"
        />
      </label>
      <h3 className="mt-8 mb-3 text-[12px] text-[#6e6e73]">{s ? 'Results' : 'Quick Links'}</h3>
      <ul className="space-y-1">
        {(s ? results : quickLinks.map((l) => ({ ...l, hint: '' }))).map((r) => (
          <li key={r.label + r.href}>
            <SmartLink href={r.href} onClick={onNavigate} className="group flex items-center gap-3 rounded-md py-1.5 text-[14px] font-semibold text-[#333336] hover:text-[#0066cc]">
              <ArrowRight className="h-3.5 w-3.5 text-[#86868b] group-hover:text-[#0066cc]" />
              {r.label}
              {r.hint && <span className="font-normal text-[#86868b]">· {r.hint}</span>}
            </SmartLink>
          </li>
        ))}
        {s && results.length === 0 && <li className="text-[14px] text-[#6e6e73]">No results for “{q}”.</li>}
      </ul>
    </div>
  )
}

export function Nav() {
  const [panel, setPanel] = useState<Panel>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSub, setMobileSub] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { count } = useBag()
  const { user } = useIdentity()

  const close = () => {
    clearTimeout(timer.current)
    setPanel(null)
    setMobileOpen(false)
    setMobileSub(null)
  }

  useEffect(close, [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
  }, [mobileOpen])

  const hoverOpen = (id: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPanel({ kind: 'menu', id }), panel ? 0 : 120)
  }
  const hoverClose = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPanel((p) => (p?.kind === 'search' ? p : null)), 150)
  }

  const activeItem = panel?.kind === 'menu' ? nav.find((n) => n.id === panel.id) : undefined
  const sub = mobileSub ? nav.find((n) => n.id === mobileSub) : undefined
  const open = panel !== null

  return (
    <>
      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-40 bg-black/10 backdrop-blur-[18px] transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 ${open || mobileOpen ? 'bg-[#fafafc]' : 'bg-[#fafafc]/80 backdrop-blur-xl backdrop-saturate-[1.8]'}`}
        onMouseLeave={hoverClose}
      >
        <nav className="mx-auto flex h-11 max-w-[1024px] items-center justify-between px-4 text-[12px] text-[#1d1d1f]/80 md:px-5" aria-label="Global">
          <Link to="/" aria-label="Pear home" className="flex h-11 items-center px-2 md:px-0" onMouseEnter={hoverClose}>
            <Logo className="h-[20px] w-[20px]" />
          </Link>
          <ul className="hidden h-full flex-1 items-center justify-between px-6 md:flex lg:px-10">
            {nav.map((item) => (
              <li key={item.id} className="h-full" onMouseEnter={() => hoverOpen(item.id)}>
                <SmartLink
                  href={item.href}
                  aria-expanded={panel?.kind === 'menu' && panel.id === item.id}
                  onFocus={() => setPanel({ kind: 'menu', id: item.id })}
                  onClick={close}
                  className={`flex h-full items-center px-2 transition-colors hover:text-[#1d1d1f] ${
                    pathname === item.href || (item.href !== '/' && pathname.startsWith(`/${item.id}`)) ? 'text-[#1d1d1f]' : ''
                  }`}
                >
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center">
            <button
              aria-label="Search pear.com"
              onMouseEnter={hoverClose}
              onClick={() => {
                setMobileOpen(false)
                setPanel((p) => (p?.kind === 'search' ? null : { kind: 'search' }))
              }}
              className="grid h-11 w-10 place-items-center hover:text-[#1d1d1f]"
            >
              {panel?.kind === 'search' ? <X className="h-[15px] w-[15px]" /> : <Search className="h-[15px] w-[15px]" />}
            </button>
            <Link
              to="/bag"
              onMouseEnter={hoverClose}
              aria-label="Shopping bag"
              className="grid h-11 w-10 place-items-center hover:text-[#1d1d1f]"
            >
              <span className="relative">
                <ShoppingBag className="h-[15px] w-[15px]" />
                {count > 0 && (
                  <span className="absolute -right-2 -bottom-1.5 grid h-[14px] min-w-[14px] place-items-center rounded-full bg-[#1d1d1f] px-[3px] text-[9px] leading-none font-semibold text-white">
                    {count}
                  </span>
                )}
              </span>
            </Link>
            <Link
              to={user ? '/account' : '/account/sign-in'}
              onMouseEnter={hoverClose}
              aria-label={user ? 'Pear Account' : 'Sign in to Pear Account'}
              title={user ? `Pear Account (${user.email})` : 'Sign in'}
              className="grid h-11 w-10 place-items-center hover:text-[#1d1d1f]"
            >
              <CircleUserRound className={`h-[16px] w-[16px] ${user ? 'text-[#0071e3]' : ''}`} />
            </Link>
            <button
              className="grid h-11 w-10 place-items-center md:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => {
                setPanel(null)
                setMobileSub(null)
                setMobileOpen((o) => !o)
              }}
            >
              <span className="relative block h-3 w-[17px]">
                <span className={`absolute left-0 block h-[1.5px] w-full bg-current transition-transform duration-300 ${mobileOpen ? 'top-[5px] rotate-45' : 'top-[2px]'}`} />
                <span className={`absolute left-0 block h-[1.5px] w-full bg-current transition-transform duration-300 ${mobileOpen ? 'top-[5px] -rotate-45' : 'top-[9px]'}`} />
              </span>
            </button>
          </div>
        </nav>

        {/* Desktop dropdown */}
        <div
          className={`absolute inset-x-0 top-11 hidden overflow-hidden bg-[#fafafc] shadow-[0_20px_30px_-20px_rgba(0,0,0,0.15)] transition-[max-height,opacity] duration-300 ease-out md:block ${
            open ? 'max-h-[520px] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
          }`}
          onMouseEnter={() => clearTimeout(timer.current)}
        >
          {activeItem?.groups && <MenuPanel key={activeItem.id} item={activeItem} onNavigate={close} />}
          {panel?.kind === 'search' && <SearchPanel onNavigate={close} />}
        </div>

        {/* Mobile search */}
        {panel?.kind === 'search' && (
          <div className="absolute inset-x-0 top-11 h-[calc(100dvh-44px)] overflow-y-auto bg-[#fafafc] md:hidden">
            <SearchPanel onNavigate={close} />
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="absolute inset-x-0 top-11 h-[calc(100dvh-44px)] overflow-y-auto bg-[#fafafc] px-10 pt-4 pb-16 md:hidden">
            {sub ? (
              <div className="menu-col">
                <button onClick={() => setMobileSub(null)} className="mb-6 -ml-1 flex items-center text-[#6e6e73]" aria-label="Back">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                {sub.groups && sub.groups.length > 0 ? (
                  sub.groups.map((g) => (
                    <div key={g.title} className="mb-8">
                      <h3 className="mb-3 text-[14px] text-[#6e6e73]">{g.title}</h3>
                      <ul className={g.primary ? 'space-y-3' : 'space-y-2.5'}>
                        {g.links.map((l) => (
                          <li key={l.label}>
                            <SmartLink href={l.href} onClick={close} className={g.primary ? 'text-[28px] font-semibold text-[#1d1d1f]' : 'text-[17px] font-semibold text-[#333336]'}>
                              {l.label}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <div className="py-8" aria-hidden="true" />
                )}
              </div>
            ) : (
              <ul className="menu-col space-y-3">
                <li>
                  <Link to="/" onClick={close} className="text-[28px] font-semibold text-[#1d1d1f]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to={user ? '/account' : '/account/sign-in'} onClick={close} className="text-[28px] font-semibold text-[#1d1d1f]">
                    {user ? 'Pear Account' : 'Sign in'}
                  </Link>
                </li>
                {nav.map((item) => (
                  <li key={item.id}>
                    <button onClick={() => setMobileSub(item.id)} className="group flex w-full items-center justify-between text-left text-[28px] font-semibold text-[#1d1d1f]">
                      {item.label}
                      <ChevronRight className="h-5 w-5 text-[#86868b] opacity-0 transition group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>
    </>
  )
}
