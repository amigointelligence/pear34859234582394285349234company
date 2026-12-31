import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import {
  ChevronRight,
  CreditCard,
  KeyRound,
  LogOut,
  Package,
  ShieldCheck,
  Signal,
  Smartphone,
  User as UserIcon,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { z } from 'zod'
import { AccountDevicePlanPanel } from '@/components/AccountDevicePlanPanel'
import { FtuNotice } from '@/components/FtuNotice'
import { ServiceIcon } from '@/components/ServiceIcon'
import { formatMonthly, getCellularPlan } from '@/data/cellular'
import { usd } from '@/data/catalog'
import {
  getAccountOverview,
  getAccountUser,
  signOutFn,
  updateAccountPasswordFn,
  updateAccountProfileFn,
  type AccountDevice,
  type AccountOrder,
} from '@/lib/account'
import { useIdentity } from '@/lib/identity'
import { formatPriceCents, getService } from '@/data/subscriptions'
import {
  cancelSubscriptionFn,
  reactivateSubscriptionFn,
  updateSubscriptionPaymentFn,
  updateSubscriptionPlanFn,
  type AccountSubscription,
} from '@/lib/subscriptions'
import { cdn } from '@/lib/img'
import { currentStage, deliveryDate, fmtDate, stagesFor } from '@/lib/orderStatus'

const tabs = ['overview', 'orders', 'subscriptions', 'devices', 'personal', 'security'] as const
type Tab = (typeof tabs)[number]

export const Route = createFileRoute('/account/')({
  validateSearch: z.object({
    tab: z.enum(tabs).optional(),
    serial: z.string().optional(),
  }),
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
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'devices', label: 'Devices', icon: Smartphone },
  { id: 'personal', label: 'Personal Information', icon: UserIcon },
  { id: 'security', label: 'Sign-In and Security', icon: KeyRound },
]

function initials(name: string, email: string) {
  const parts = (name || email).split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'P'
}

function AccountPage() {
  const { user, orders, devices, subscriptions = [] } = Route.useLoaderData()
  const { tab = 'overview', serial } = Route.useSearch()
  const router = useRouter()
  const navigate = Route.useNavigate()
  const { setUser } = useIdentity()

  const signOut = async () => {
    try {
      await signOutFn()
      setUser(null)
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
          {tab === 'overview' && (
            <Overview
              name={user.name}
              orders={orders}
              devices={devices}
              subscriptions={subscriptions}
              go={(t, targetSerial) =>
                navigate({ search: targetSerial ? { tab: t, serial: targetSerial } : { tab: t }, replace: true })
              }
            />
          )}
          {tab === 'orders' && <Orders orders={orders} />}
          {tab === 'subscriptions' && <Subscriptions subscriptions={subscriptions} />}
          {tab === 'devices' && <Devices devices={devices} initialSerial={serial} />}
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

function Overview({
  name,
  orders,
  devices,
  subscriptions,
  go,
}: {
  name: string
  orders: Array<AccountOrder>
  devices: Array<AccountDevice>
  subscriptions: Array<AccountSubscription>
  go: (t: Tab, serial?: string) => void
}) {
  const first = name.split(' ')[0]
  const activeSubs = subscriptions.filter((s) => s.status === 'active')
  const cellularDevices = devices.filter((d) => d.supportsCellular)
  return (
    <div className="space-y-6">
      <h1 className="text-[32px] font-semibold tracking-tight md:text-[40px]">{first ? `Hi, ${first}.` : 'Welcome.'}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Tile icon={Package} title="Orders" value={orders.length ? `${orders.length} order${orders.length > 1 ? 's' : ''}` : 'No orders yet'} onClick={() => go('orders')} />
        <Tile icon={CreditCard} title="Subscriptions" value={activeSubs.length ? `${activeSubs.length} active service${activeSubs.length > 1 ? 's' : ''}` : 'No subscriptions'} onClick={() => go('subscriptions')} />
        <Tile icon={Smartphone} title="Devices" value={devices.length ? `${devices.length} device${devices.length > 1 ? 's' : ''}` : 'No devices yet'} onClick={() => go('devices')} />
      </div>
      {cellularDevices.length > 0 && (
        <Card
          title="Pear Cellular"
          subtitle="Add, change, or remove cellular service on your compatible phones."
          action={
            <button onClick={() => go('devices', cellularDevices[0].serial)} className="shrink-0 text-[14px] text-[#0066cc] hover:underline">
              Manage ›
            </button>
          }
        >
          <ul className="divide-y divide-black/10">
            {cellularDevices.map((d) => {
              const plan = getCellularPlan(d.cellularPlan?.planId)
              return (
                <li key={d.serial} className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e8f8ea] text-[#158a24]">
                      <Signal className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-[#1d1d1f]">{d.name}</p>
                      <p className="text-[13px] text-[#6e6e73]">
                        {plan
                          ? `Pear Cellular ${plan.name} · ${plan.network} · ${formatMonthly(plan.monthlyCents)}`
                          : 'No Pear Cellular plan active'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => go('devices', d.serial)}
                    className="rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                  >
                    {plan ? 'Manage Plan' : 'Add Plan'}
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
      {subscriptions[0] && (
        <Card
          title="Active subscription"
          subtitle={`${getService(subscriptions[0].serviceId)?.name || 'Pear Service'} · ${subscriptions[0].planId} plan`}
          action={
            <button onClick={() => go('subscriptions')} className="shrink-0 text-[14px] text-[#0066cc] hover:underline">
              Manage ›
            </button>
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ServiceIcon
                serviceId={subscriptions[0].serviceId}
                className="h-11 w-11 shadow-sm ring-1 ring-black/5"
                decorative
              />
              <div>
                <p className="text-[17px] font-semibold text-[#1d1d1f]">
                  {getService(subscriptions[0].serviceId)?.name} ({subscriptions[0].planId})
                </p>
                <p className="text-[14px] text-[#6e6e73]">
                  {formatPriceCents(subscriptions[0].priceCents)} billed {subscriptions[0].term} · Next renewal{' '}
                  {fmtDate(new Date(subscriptions[0].renewsAt))}
                </p>
              </div>
            </div>
            <button
              onClick={() => go('subscriptions')}
              className="rounded-full bg-[#f5f5f7] px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5"
            >
              Change Payment Terms
            </button>
          </div>
        </Card>
      )}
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

function Devices({ devices, initialSerial }: { devices: Array<AccountDevice>; initialSerial?: string }) {
  const [open, setOpen] = useState<string | null>(() => {
    if (initialSerial && devices.some((d) => d.serial === initialSerial)) return initialSerial
    return devices.find((d) => d.supportsCellular)?.serial ?? null
  })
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
  const selectedPlan = getCellularPlan(selected?.cellularPlan?.planId)
  return (
    <Card title="Devices" subtitle="Your Pear devices from orders on this Pear Account.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {devices.map((d) => {
          const delivered = currentStage(stagesFor(d.orderedAt, d.deliveryMethod)).id === 'delivered'
          const plan = getCellularPlan(d.cellularPlan?.planId)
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
              {d.supportsCellular && (
                <span className={`mt-1.5 text-[11px] font-medium ${plan ? 'text-[#158a24]' : 'text-[#6e6e73]'}`}>
                  {plan ? `Pear Cellular ${plan.name} · ${formatMonthly(plan.monthlyCents)}` : 'No cellular plan'}
                </span>
              )}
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
            {selected.supportsCellular && (
              <Info
                k="Pear Cellular Plan"
                v={
                  selectedPlan
                    ? `${selectedPlan.name} (${selectedPlan.network} · ${formatMonthly(selectedPlan.monthlyCents)})`
                    : 'No active plan'
                }
              />
            )}
            <Info
              k="Coverage"
              v={
                selected.care ? (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#1d8e3e]" /> {selected.care.plan} until {fmtDate(addYears(selected.orderedAt, selected.care.years))}
                  </span>
                ) : (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>Limited Warranty (1 year)</span>
                    <Link
                      to="/buy/pearcare"
                      search={{ target: 'existing', serial: selected.serial }}
                      className="text-[13px] font-medium text-[#0066cc] hover:underline"
                    >
                      Add PearCare ›
                    </Link>
                  </span>
                )
              }
            />
          </dl>
          {selected.supportsCellular && <AccountDevicePlanPanel device={selected} />}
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
  const { setUser } = useIdentity()
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const full = String(new FormData(e.currentTarget).get('name') ?? '').trim()
    if (!full) return
    setState('saving')
    try {
      const res = await updateAccountProfileFn({ data: { name: full } })
      setUser(res.user)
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
      await updateAccountPasswordFn({ data: { password: pw } })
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

function Subscriptions({ subscriptions }: { subscriptions: Array<AccountSubscription> }) {
  const router = useRouter()
  const [managingId, setManagingId] = useState<string | null>(null)
  const [editTerm, setEditTerm] = useState<'monthly' | 'annual'>('monthly')
  const [editPlanId, setEditPlanId] = useState<string>('')
  const [editPayment, setEditPayment] = useState<'pearpay' | 'card' | 'balance'>('pearpay')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const openManage = (sub: AccountSubscription) => {
    setManagingId(sub.id)
    setEditTerm(sub.term)
    setEditPlanId(sub.planId)
    setEditPayment(sub.paymentMethod)
    setMessage(null)
  }

  const handleUpdatePlanOrTerm = async (sub: AccountSubscription) => {
    setBusy(true)
    setMessage(null)
    try {
      await updateSubscriptionPlanFn({
        data: {
          id: sub.id,
          planId: editPlanId,
          term: editTerm,
        },
      })
      if (editPayment !== sub.paymentMethod) {
        await updateSubscriptionPaymentFn({
          data: {
            id: sub.id,
            paymentMethod: editPayment,
          },
        })
      }
      await router.invalidate()
      setMessage({ text: 'Your payment term, plan, and payment method were updated successfully.', type: 'success' })
    } catch {
      setMessage({ text: 'Could not update subscription. Please try again.', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleCancel = async (sub: AccountSubscription) => {
    if (!confirm(`Are you sure you want to cancel your ${getService(sub.serviceId)?.name || 'Pear'} subscription? You will retain access until ${fmtDate(new Date(sub.renewsAt))}.`)) {
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      await cancelSubscriptionFn({ data: { id: sub.id } })
      await router.invalidate()
      setMessage({
        text: `Your subscription will cancel on ${fmtDate(new Date(sub.renewsAt))}. You will not be charged again.`,
        type: 'success',
      })
    } catch {
      setMessage({ text: 'Could not cancel subscription. Try again in a moment.', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleReactivate = async (sub: AccountSubscription) => {
    setBusy(true)
    setMessage(null)
    try {
      await reactivateSubscriptionFn({ data: { id: sub.id } })
      await router.invalidate()
      setMessage({ text: 'Your subscription has been renewed and is now active.', type: 'success' })
    } catch {
      setMessage({ text: 'Could not reactivate subscription. Please try again.', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <Card
        title="Your Subscriptions"
        subtitle="Manage billing terms, switch plans, or cancel subscriptions on your Pear Account."
        action={
          <Link
            to="/subscribe"
            className="rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0077ed]"
          >
            + Add Subscription
          </Link>
        }
      >
        {subscriptions.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-[15px] text-[#6e6e73]">You do not have any active Pear subscriptions right now.</p>
            <div className="mt-4">
              <Link
                to="/subscribe"
                className="inline-block rounded-full bg-[#0071e3] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0077ed]"
              >
                Explore Pear Subscriptions
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {subscriptions.map((sub) => {
              const service = getService(sub.serviceId)
              const currentPlan = service?.plans.find((p) => p.id === sub.planId)
              const isManaging = managingId === sub.id
              const isCancelled = sub.status === 'cancelled'
              const renewDate = fmtDate(new Date(sub.renewsAt))

              return (
                <div
                  key={sub.id}
                  className="rounded-[18px] border border-black/10 bg-white p-5 transition shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {service && (
                        <ServiceIcon
                          serviceId={service.id}
                          image={service.image}
                          name={service.name}
                          className="h-14 w-14 shadow-sm ring-1 ring-black/5"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[18px] font-semibold text-[#1d1d1f]">
                            {service?.name || sub.serviceId}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isCancelled
                                ? 'bg-[#fff4e5] text-[#b25e00]'
                                : 'bg-[#e8f5ec] text-[#1d8e3e]'
                            }`}
                          >
                            {isCancelled ? `Cancels ${renewDate}` : 'Active'}
                          </span>
                        </div>
                        <p className="mt-1 text-[14px] text-[#6e6e73]">
                          {currentPlan?.name || sub.planId} Plan · {formatPriceCents(sub.priceCents)} billed{' '}
                          {sub.term}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#86868b]">
                          {isCancelled ? 'Access expires' : 'Next renewal'}: {renewDate} · Billed to{' '}
                          {sub.paymentMethod === 'pearpay'
                            ? 'PearPay'
                            : sub.paymentMethod === 'card'
                              ? 'Credit Card'
                              : 'Pear Account Balance'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCancelled ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReactivate(sub)}
                          className="rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                        >
                          Resume Subscription
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => (isManaging ? setManagingId(null) : openManage(sub))}
                          className="rounded-full bg-[#f5f5f7] px-4 py-1.5 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5"
                        >
                          {isManaging ? 'Done' : 'Manage Terms ›'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Interactive Management Panel */}
                  {isManaging && service && (
                    <div className="mt-6 border-t border-black/10 pt-6 space-y-6 bg-[#fbfbfd] -mx-5 -mb-5 p-6 rounded-b-[18px]">
                      {message && (
                        <div
                          className={`rounded-[12px] p-3 text-[13px] ${
                            message.type === 'success'
                              ? 'bg-[#e8f5ec] text-[#1d8e3e]'
                              : 'bg-[#fff2f2] text-[#e30000]'
                          }`}
                        >
                          {message.text}
                        </div>
                      )}

                      {/* Payment Term Selection */}
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#1d1d1f]">Change Payment Term</h4>
                        <p className="text-[12px] text-[#6e6e73]">
                          Switch between paying monthly or annually.
                        </p>

                        <div className="mt-3 grid grid-cols-2 gap-3 max-w-md">
                          <button
                            type="button"
                            onClick={() => setEditTerm('monthly')}
                            className={`rounded-[12px] border p-3 text-left transition ${
                              editTerm === 'monthly'
                                ? 'border-[#0071e3] bg-white shadow-sm'
                                : 'border-[#d2d2d7] bg-[#f5f5f7]'
                            }`}
                          >
                            <span className="block text-[13px] font-semibold">Monthly</span>
                            <span className="block text-[12px] text-[#6e6e73]">
                              {formatPriceCents(
                                (service.plans.find((p) => p.id === editPlanId) || currentPlan || service.plans[0])
                                  .monthlyPriceCents,
                              )}
                              /month
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditTerm('annual')}
                            className={`rounded-[12px] border p-3 text-left transition ${
                              editTerm === 'annual'
                                ? 'border-[#0071e3] bg-white shadow-sm'
                                : 'border-[#d2d2d7] bg-[#f5f5f7]'
                            }`}
                          >
                            <span className="block text-[13px] font-semibold">Annual</span>
                            <span className="block text-[12px] text-[#6e6e73]">
                              {formatPriceCents(
                                (service.plans.find((p) => p.id === editPlanId) || currentPlan || service.plans[0])
                                  .annualPriceCents,
                              )}
                              /year
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Plan Tier Selection */}
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#1d1d1f]">Change Plan Tier</h4>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {service.plans.map((p) => {
                            const isChosen = editPlanId === p.id
                            const price = editTerm === 'annual' ? p.annualPriceCents : p.monthlyPriceCents
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setEditPlanId(p.id)}
                                className={`rounded-[12px] border p-3 text-left transition ${
                                  isChosen
                                    ? 'border-[#0071e3] bg-white shadow-sm'
                                    : 'border-[#d2d2d7] bg-[#f5f5f7]'
                                }`}
                              >
                                <span className="block text-[14px] font-semibold">{p.name}</span>
                                <span className="block text-[12px] text-[#6e6e73]">
                                  {formatPriceCents(price)}/{editTerm === 'annual' ? 'yr' : 'mo'}
                                </span>
                                {p.storage && (
                                  <span className="block text-[11px] text-[#86868b]">{p.storage}</span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Payment Method */}
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#1d1d1f]">Payment Method</h4>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {(['pearpay', 'card', 'balance'] as const).map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setEditPayment(method)}
                              className={`rounded-full px-4 py-1.5 text-[12px] font-medium border transition ${
                                editPayment === method
                                  ? 'bg-[#0071e3] text-white border-[#0071e3]'
                                  : 'bg-white text-[#1d1d1f] border-[#d2d2d7] hover:border-black'
                              }`}
                            >
                              {method === 'pearpay'
                                ? 'PearPay'
                                : method === 'card'
                                  ? 'Credit Card'
                                  : 'Pear Account Balance'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-black/10">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleUpdatePlanOrTerm(sub)}
                            className="rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50"
                          >
                            {busy ? 'Saving…' : 'Save Changes'}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setManagingId(null)}
                            className="rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#1d1d1f] border border-[#d2d2d7] hover:bg-black/5"
                          >
                            Cancel
                          </button>
                        </div>

                        {!isCancelled && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleCancel(sub)}
                            className="text-[13px] text-[#e30000] hover:underline"
                          >
                            Cancel Subscription
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Explore More Pear Subscriptions */}
      <Card
        title="More Services from Pear"
        subtitle="Expand your Pear experience across music, originals, storage, and news."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: 'pear-one', name: 'Pear One', tag: 'All-in-one bundle', price: '$19.95/mo', href: '/subscribe/pear-one' },
            { id: 'pear-music', name: 'Pear Music', tag: '100M+ songs lossless', price: '$10.99/mo', href: '/subscribe/pear-music' },
            { id: 'peartv', name: 'PearTV+', tag: '4K Pear Originals', price: '$9.99/mo', href: '/subscribe/peartv' },
            { id: 'pearcloud', name: 'PearCloud Go', tag: 'Encrypted backup', price: '$2.99/mo', href: '/subscribe/pearcloud' },
            { id: 'pearpodcasts', name: 'PearPodcasts+', tag: 'Ad-free shows', price: '$4.99/mo', href: '/subscribe/pearpodcasts' },
            { id: 'pearnews', name: 'PearNews+', tag: '300+ magazines', price: '$12.99/mo', href: '/subscribe/pearnews' },
            { id: 'pearbooks', name: 'PearBooks+', tag: 'eBooks & audiobooks', price: '$9.99/mo', href: '/subscribe/pearbooks' },
            { id: 'upsmail', name: 'UPSMail Business', tag: 'Domain hosting', price: '$29.99/mo', href: '/subscribe/upsmail' },
          ].map((item) => (
            <Link
              key={item.id}
              to="/subscribe/$serviceId"
              params={{ serviceId: item.id }}
              className="flex flex-col justify-between rounded-[16px] border border-[#d2d2d7] p-4 transition hover:border-[#0071e3] hover:shadow-sm"
            >
              <div>
                <ServiceIcon
                  serviceId={item.id}
                  name={item.name}
                  className="h-10 w-10 mb-3 shadow-sm ring-1 ring-black/5"
                  decorative
                />
                <p className="text-[15px] font-semibold text-[#1d1d1f]">{item.name}</p>
                <p className="text-[12px] text-[#6e6e73]">{item.tag}</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 border-t border-black/5">
                <span className="text-[12px] font-medium text-[#1d1d1f]">{item.price}</span>
                <span className="text-[12px] font-semibold text-[#0066cc]">Subscribe ›</span>
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
