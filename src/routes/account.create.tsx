import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AuthError, signup } from '@netlify/identity'
import { FtuNotice } from '@/components/FtuNotice'
import { Logo } from '@/components/Logo'

export const Route = createFileRoute('/account/create')({
  head: () => ({ meta: [{ title: 'Create Your Pear Account' }] }),
  component: CreateAccount,
})

function CreateAccount() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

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
      const fullName = `${v('firstName')} ${v('lastName')}`.trim()
      const user = await signup(v('email'), password, { full_name: fullName, first_name: v('firstName'), last_name: v('lastName'), ftu_acknowledged: true })
      if (user.confirmedAt) {
        await router.invalidate()
        await router.navigate({ to: '/account' })
      } else {
        setSentTo(v('email'))
      }
    } catch (err) {
      const msg = err instanceof AuthError ? err.message : ''
      setError(/already|registered|exists/i.test(msg) ? 'A Pear Account already exists for this email. Try signing in.' : 'We couldn’t create your Pear Account. Check your details and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (sentTo) {
    return (
      <div className="px-6 pt-20 pb-32 text-center">
        <MailCheck className="mx-auto h-12 w-12 text-[#0071e3]" />
        <h1 className="mt-5 text-[32px] font-semibold tracking-tight">Verify your email address.</h1>
        <p className="mx-auto mt-3 max-w-md text-[17px] text-[#6e6e73]">
          We sent a link to <span className="font-semibold text-[#1d1d1f]">{sentTo}</span>. Open it to finish creating your Pear Account, then sign in.
        </p>
        <Link to="/account/sign-in" className="mt-8 inline-block rounded-[12px] bg-[#0071e3] px-8 py-3.5 text-[17px] text-white hover:bg-[#0077ed]">
          Go to Sign In
        </Link>
      </div>
    )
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
            <Link to="/account/sign-in" className="text-[#0066cc] hover:underline">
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
