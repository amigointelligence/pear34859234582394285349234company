import { Link, useRouterState } from '@tanstack/react-router'

const links = [
  { label: 'Overview', to: '/cellular' },
  { label: 'Phones', to: '/cellular/phones' },
  { label: 'Plans', to: '/cellular/plans' },
  { label: 'Coverage', to: '/cellular/coverage' },
  { label: 'Switch', to: '/cellular/switch' },
  { label: 'Support', to: '/cellular/support' },
] as const

/** Clean sticky sub-navigation bar for all Cellular section pages. */
export function CellularSubnav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <div className="sticky top-11 z-30 border-b border-black/10 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-1.5 px-5 py-2.5 sm:h-[52px] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-0">
        <Link to="/cellular" className="shrink-0 whitespace-nowrap text-[17px] font-semibold tracking-tight text-[#1d1d1f] sm:text-[19px]">
          Pear Cellular
        </Link>
        <nav aria-label="Cellular navigation" className="no-scrollbar flex items-center gap-4 overflow-x-auto text-[12px] sm:gap-5">
          {links.map((item) => {
            const active = pathname === item.to || (item.to !== '/cellular' && pathname.startsWith(item.to))
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 whitespace-nowrap transition-colors ${
                  active ? 'font-semibold text-[#1d1d1f]' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
