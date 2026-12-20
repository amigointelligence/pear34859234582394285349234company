import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { FtuNotice } from '@/components/FtuNotice'
import { Logo } from '@/components/Logo'
import { signUpFn } from '@/lib/account'
import { useIdentity } from '@/lib/identity'

const safeRedirect = (r?: string) => (r && r.startsWith('/') && !r.startsWith('//') ? r : '/account')

export const Route = createFileRoute('/account/create')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Create Your Pear Account' }] }),
  component: CreateAccount,
})

function CreateAccount() {
  const router = useRouter()
  const { setUser } = useIdentity()
  const { redirect } = Route.useSearch()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const password = String(f.get('password') ?? '')
    setError(null)
    if (password.length < 8) return setError('Your password must be at least 8 characters.')
    if (password !== String(f.get('confirm') ?? '')) return setError('The passwords you entered don’t match.')
    if (!f.get('ftu')) return setError('Please confirm you understand that Pear is part of the Fictional Tech Universe.')
    setBusy(true)
    try {
      const res = await signUpFn({
        data: {
          firstName: v('firstName'),
          lastName: v('lastName'),
          email: v('email'),
          password,
          ftuAcknowledged: Boolean(f.get('ftu')),
        },
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setUser(res.user)
      await router.invalidate()
      await router.navigate({ href: safeRedirect(redirect) })
    } catch {
      setError('We couldn’t create your Pear Account. Check your details and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white px-6 pt-14 pb-24 md:pt-20">
      <div className="mx-auto max-w-[480px]">
        <div className="text-center">
          <Logo className="mx-auto h-12 w-12" />
          <h1 className="mt-6 text-[32px] font-semibold tracking-tight md:text-[40px]">Create Your Pear Account</h1>
          <p className="mt-2 text-[17px] text-[#6e6e73]">One Pear Account is all you need to shop the Pear Store, track orders and see your devices.</p>
          <p className="mt-3 text-[14px]">
            Already have a Pear Account?{' '}
            <Link to="/account/sign-in" search={{ redirect }} className="text-[#0066cc] hover:underline">
              Sign in ›
            </Link>
          </p>
        </div>

        <FtuNotice className="mt-10" />

        <form onSubmit={submit} className="mt-8 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" name="firstName" autoComplete="given-name" />
            <Field label="Last name" name="lastName" autoComplete="family-name" />
          </div>
          <div className="pt-4">
            <Field label="name@example.com" name="email" type="email" autoComplete="email" />
            <p className="mt-2 px-1 text-[12px] text-[#6e6e73]">This will be your new Pear Account.</p>
          </div>
          <div className="space-y-3 pt-4">
            <Field label="Password" name="password" type="password" autoComplete="new-password" />
            <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" />
            <p className="px-1 text-[12px] text-[#6e6e73]">Use at least 8 characters.</p>
          </div>
          <label className="flex items-start gap-3 rounded-[12px] border border-[#d2d2d7] p-4 text-[14px]">
            <input type="checkbox" name="ftu" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#0071e3]" />
            <span>
              I understand Pear is part of the <span className="font-semibold">Fictional Tech Universe (FTU)</span>. I’m not really buying products, and no payment is taken.
            </span>
          </label>
          {error && (
            <p role="alert" className="text-[14px] text-[#e30000]">
              {error}
            </p>
          )}
          <button disabled={busy} className="mt-3 w-full rounded-[12px] bg-[#0071e3] py-3.5 text-[17px] text-white hover:bg-[#0077ed] disabled:opacity-60">
            {busy ? 'Creating your Pear Account…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, ...rest }: { label: string; name: string; type?: string; autoComplete?: string }) {
  return (
    <label className="relative block">
      <input
        {...rest}
        required
        placeholder=" "
        className="peer h-14 w-full rounded-[12px] border border-[#86868b] bg-white px-4 pt-4 text-[17px] outline-none focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]"
      />
      <span className="pointer-events-none absolute top-2 left-4 text-[12px] text-[#6e6e73] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[17px] peer-focus:top-2 peer-focus:text-[12px]">
        {label}
      </span>
    </label>
  )
}
