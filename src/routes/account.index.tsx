import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { ChevronRight, KeyRound, LogOut, Package, ShieldCheck, Smartphone, User as UserIcon } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { z } from 'zod'
import { logout, updateUser } from '@netlify/identity'
import { FtuNotice } from '@/components/FtuNotice'
import { usd } from '@/data/catalog'
import { getAccountOverview, getAccountUser, type AccountDevice, type AccountOrder } from '@/lib/account'
import { cdn } from '@/lib/img'
import { currentStage, deliveryDate, fmtDate, stagesFor } from '@/lib/orderStatus'

const tabs = ['overview', 'orders', 'devices', 'personal', 'security'] as const
type Tab = (typeof tabs)[number]

export const Route = createFileRoute('/account/')({
  validateSearch: z.object({ tab: z.enum(tabs).optional() }),
  beforeLoad: async () => {
    const user = await getAccountUser()
    if (!user) throw redirect({ to: '/account/sign-in', search: { redirect: '/account' } })
  },
  loader: () => getAccountOverview(),
  head: () => ({ meta: [{ title: 'Pear Account' }, { name: 'robots', content: 'noindex' }] }),
  component: AccountPage,
})

const nav: Array<{ id: Tab; label: string; icon: typeof UserIcon }> = [
  { id: 'overview', label: 'Overview', icon: UserIcon },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'devices', label: 'Devices', icon: Smartphone },
  { id: 'personal', label: 'Personal Information', icon: UserIcon },
  { id: 'security', label: 'Sign-In and Security', icon: KeyRound },
]

function initials(name: string, email: string) {
  const parts = (name || email).split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'P'
}

function AccountPage() {
  const { user, orders, devices } = Route.useLoaderData()
  const { tab = 'overview' } = Route.useSearch()
  const router = useRouter()
  const navigate = Route.useNavigate()

  const signOut = async () => {
    try {
      await logout()
    } finally {
      await router.invalidate()
      await router.navigate({ to: '/account/sign-in', search: {} })
    }
  }

  return (
    <div className="bg-[#f5f5f7] pb-24">
      <div className="border-b border-black/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-[1080px] items-center justify-between px-5">
          <span className="text-[21px] font-semibold tracking-tight">Pear Account</span>
          <button onClick={signOut} className="flex items-center gap-1.5 text-[12px] text-[#0066cc] hover:underline">
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1080px] gap-10 px-5 pt-10 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside>
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-gradient-to-br from-[#8e8e93] to-[#48484a] text-[32px] font-semibold text-white">
              {initials(user.name, user.email)}
            </div>
            <p className="mt-4 text-[21px] font-semibold">{user.name || 'Pear Account'}</p>
            <p className="text-[14px] text-[#6e6e73]">{user.email}</p>
          </div>
          <nav className="no-scrollbar mt-8 flex gap-1 overflow-x-auto md:flex-col" aria-label="Account">
            {nav.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => navigate({ search: { tab: id }, replace: true })}
                className={`flex shrink-0 items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[14px] ${tab === id ? 'bg-white font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.06)]' : 'hover:bg-black/[0.04]'}`}
              >
                <Icon className="h-4 w-4 text-[#6e6e73]" /> {label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">
          {tab === 'overview' && <Overview name={user.name} orders={orders} devices={devices} go={(t) => navigate({ search: { tab: t }, replace: true })} />}
          {tab === 'orders' && <Orders orders={orders} />}
          {tab === 'devices' && <Devices devices={devices} />}
          {tab === 'personal' && <Personal name={user.name} email={user.email} />}
          {tab === 'security' && <Security />}
          <FtuNotice className="mt-10" />
        </main>
      </div>
    </div>
  )
}

function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-[18px] bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.04)] md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[21px] font-semibold md:text-[24px]">{title}</h2>
          {subtitle && <p className="mt-1 text-[14px] text-[#6e6e73]">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Overview({ name, orders, devices, go }: { name: string; orders: Array<AccountOrder>; devices: Array<AccountDevice>; go: (t: Tab) => void }) {
  const first = name.split(' ')[0]
  return (
    <div className="space-y-6">
      <h1 className="text-[32px] font-semibold tracking-tight md:text-[40px]">{first ? `Hi, ${first}.` : 'Welcome.'}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Tile icon={Package} title="Orders" value={orders.length ? `${orders.length} order${orders.length > 1 ? 's' : ''}` : 'No orders yet'} onClick={() => go('orders')} />
        <Tile icon={Smartphone} title="Devices" value={devices.length ? `${devices.length} device${devices.length > 1 ? 's' : ''}` : 'No devices yet'} onClick={() => go('devices')} />
      </div>
      {orders[0] && (
        <Card title="Latest order" subtitle={`Order ${orders[0].id}`} action={<Link to="/order/$orderId" params={{ orderId: orders[0].id }} className="shrink-0 text-[14px] text-[#0066cc] hover:underline">View ›</Link>}>
          <OrderRow order={orders[0]} />
        </Card>
      )}
      {!orders.length && (
        <Card title="Start shopping" subtitle="Orders you place while signed in will show up here, and your new devices will appear in Devices.">
          <Link to="/store" className="inline-block rounded-full bg-[#0071e3] px-5 py-2 text-[14px] text-white hover:bg-[#0077ed]">
            Shop the Pear Store
          </Link>
        </Card>
      )}
    </div>
  )
}

function Tile({ icon: Icon, title, value, onClick }: { icon: typeof Package; title: string; value: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-4 rounded-[18px] bg-white p-6 text-left shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <Icon className="h-8 w-8 text-[#0071e3]" />
      <span className="flex-1">
        <span className="block text-[17px] font-semibold">{title}</span>
        <span className="block text-[14px] text-[#6e6e73]">{value}</span>
      </span>
      <ChevronRight className="h-5 w-5 text-[#86868b]" />
    </button>
  )
}

function OrderRow({ order }: { order: AccountOrder }) {
  const stage = currentStage(stagesFor(order.createdAt, order.deliveryMethod))
  const arrives = deliveryDate(new Date(order.createdAt), order.deliveryMethod)
  const items = order.items.filter((i) => !i.productId.startsWith('pearcare-'))
  return (
    <div>
      <p className="text-[15px]">
        <span className="font-semibold">{stage.id === 'delivered' ? `Delivered ${fmtDate(arrives)}` : `${stage.label} · Arrives ${fmtDate(arrives)}`}</span>
        <span className="text-[#6e6e73]"> · {usd(order.total)}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {items.slice(0, 6).map((i, n) => (
          <div key={n} className="flex items-center gap-3 rounded-[12px] bg-[#f5f5f7] py-2 pr-4 pl-2">
            <img src={cdn(i.image, 120)} alt="" className="h-12 w-12 object-contain" />
            <span className="text-[13px]">
              <span className="block font-semibold">{i.name}</span>
              <span className="text-[#6e6e73]">{i.summary.slice(0, 2).join(' · ')}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Orders({ orders }: { orders: Array<AccountOrder> }) {
  return (
    <Card title="Your orders" subtitle="Orders placed with your Pear Account.">
      {orders.length === 0 ? (
        <p className="text-[15px] text-[#6e6e73]">
          You haven’t placed any orders yet.{' '}
          <Link to="/store" className="text-[#0066cc] hover:underline">
            Shop the Pear Store ›
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-[#d2d2d7]">
          {orders.map((o) => (
            <li key={o.id} className="py-6 first:pt-0 last:pb-0">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[14px] text-[#6e6e73]">
                  Order <span className="font-semibold text-[#1d1d1f]">{o.id}</span> · Placed {fmtDate(new Date(o.createdAt))} · Shipping to {o.city}
                </p>
                <Link to="/order/$orderId" params={{ orderId: o.id }} className="text-[14px] text-[#0066cc] hover:underline">
                  View order details ›
                </Link>
              </div>
              <OrderRow order={o} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function Devices({ devices }: { devices: Array<AccountDevice> }) {
  const [open, setOpen] = useState<string | null>(null)
  if (devices.length === 0) {
    return (
      <Card title="Devices" subtitle="Pear devices you buy with this Pear Account will appear here.">
        <Link to="/store" className="inline-block rounded-full bg-[#0071e3] px-5 py-2 text-[14px] text-white hover:bg-[#0077ed]">
          Shop the Pear Store
        </Link>
      </Card>
    )
  }
  const selected = devices.find((d) => d.serial === open)
  return (
    <Card title="Devices" subtitle="Your Pear devices from orders on this Pear Account.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {devices.map((d) => {
          const delivered = currentStage(stagesFor(d.orderedAt, d.deliveryMethod)).id === 'delivered'
          return (
            <button
              key={d.serial}
              onClick={() => setOpen(open === d.serial ? null : d.serial)}
              className={`flex flex-col items-center rounded-[18px] border p-5 text-center transition ${open === d.serial ? 'border-[#0071e3] shadow-[0_0_0_1px_#0071e3]' : 'border-[#d2d2d7] hover:border-[#86868b]'}`}
            >
              <img src={cdn(d.image, 300)} alt="" className="h-28 w-full object-contain" />
              <span className="mt-4 text-[15px] font-semibold">{d.name}</span>
              <span className="text-[12px] text-[#6e6e73]">{d.summary[0] ?? ''}</span>
              <span className={`mt-2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${delivered ? 'bg-[#e8f5ec] text-[#1d8e3e]' : 'bg-[#eef5ff] text-[#0066cc]'}`}>
                {delivered ? 'Active' : `Arriving ${fmtDate(deliveryDate(new Date(d.orderedAt), d.deliveryMethod))}`}
              </span>
            </button>
          )
        })}
      </div>
      {selected && (
        <div className="fade-in mt-6 rounded-[18px] bg-[#f5f5f7] p-6">
          <h3 className="text-[19px] font-semibold">{selected.name}</h3>
          <dl className="mt-4 grid gap-x-8 gap-y-3 text-[14px] sm:grid-cols-2">
            <Info k="Serial number" v={<span className="font-mono">{selected.serial}</span>} />
            <Info k="Configuration" v={selected.summary.join(' · ') || '—'} />
            <Info k="Order" v={<Link to="/order/$orderId" params={{ orderId: selected.orderId }} className="text-[#0066cc] hover:underline">{selected.orderId}</Link>} />
            <Info k="Purchased" v={fmtDate(new Date(selected.orderedAt))} />
            <Info
              k="Coverage"
              v={
                selected.care ? (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#1d8e3e]" /> {selected.care.plan} until {fmtDate(addYears(selected.orderedAt, selected.care.years))}
                  </span>
                ) : (
                  'Limited Warranty (1 year)'
                )
              }
            />
          </dl>
        </div>
      )}
    </Card>
  )
}

const addYears = (iso: string, y: number) => {
  const d = new Date(iso)
  d.setFullYear(d.getFullYear() + y)
  return d
}

function Info({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] text-[#6e6e73]">{k}</dt>
      <dd className="mt-0.5">{v}</dd>
    </div>
  )
}

function Personal({ name, email }: { name: string; email: string }) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const full = String(new FormData(e.currentTarget).get('name') ?? '').trim()
    if (!full) return
    setState('saving')
    try {
      await updateUser({ data: { full_name: full } })
      await router.invalidate()
      setState('saved')
    } catch {
      setState('error')
    }
  }
  return (
    <Card title="Personal Information" subtitle="Manage your name and the email for your Pear Account.">
      <form onSubmit={save} className="max-w-md space-y-4">
        <label className="block text-[14px]">
          <span className="text-[#6e6e73]">Name</span>
          <input name="name" defaultValue={name} required className="mt-1 h-12 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3]" />
        </label>
        <div className="text-[14px]">
          <span className="text-[#6e6e73]">Pear Account email</span>
          <p className="mt-1 text-[17px]">{email}</p>
        </div>
        <button disabled={state === 'saving'} className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] text-white hover:bg-[#0077ed] disabled:opacity-60">
          {state === 'saving' ? 'Saving…' : 'Save'}
        </button>
        {state === 'saved' && <p className="text-[14px] text-[#1d8e3e]">Your name was updated.</p>}
        {state === 'error' && <p className="text-[14px] text-[#e30000]">We couldn’t update your name. Try again.</p>}
      </form>
    </Card>
  )
}

function Security() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const pw = String(f.get('password') ?? '')
    if (pw.length < 8) return (setState('error'), setMsg('Use at least 8 characters.'))
    if (pw !== String(f.get('confirm') ?? '')) return (setState('error'), setMsg('The passwords don’t match.'))
    setState('saving')
    try {
      await updateUser({ password: pw })
      form.reset()
      setState('saved')
    } catch {
      setState('error')
      setMsg('We couldn’t change your password. Try signing out and back in.')
    }
  }
  return (
    <Card title="Sign-In and Security" subtitle="Change the password for your Pear Account.">
      <form onSubmit={save} className="max-w-md space-y-3">
        <input name="password" type="password" autoComplete="new-password" placeholder="New password" aria-label="New password" required className="h-12 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3]" />
        <input name="confirm" type="password" autoComplete="new-password" placeholder="Confirm new password" aria-label="Confirm new password" required className="h-12 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3]" />
        <button disabled={state === 'saving'} className="rounded-full bg-[#0071e3] px-5 py-2 text-[14px] text-white hover:bg-[#0077ed] disabled:opacity-60">
          {state === 'saving' ? 'Saving…' : 'Change Password'}
        </button>
        {state === 'saved' && <p className="text-[14px] text-[#1d8e3e]">Your password was changed.</p>}
        {state === 'error' && <p className="text-[14px] text-[#e30000]">{msg}</p>}
      </form>
    </Card>
  )
}
