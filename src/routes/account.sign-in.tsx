import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { z } from 'zod'
import { AuthError, login, requestPasswordRecovery } from '@netlify/identity'
import { FtuNotice } from '@/components/FtuNotice'
import { Logo } from '@/components/Logo'

export const Route = createFileRoute('/account/sign-in')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Sign in - Pear Account' }] }),
  component: SignIn,
})

/** Only allow same-site redirects after sign-in. */
const safeRedirect = (r?: string) => (r && r.startsWith('/') && !r.startsWith('//') ? r : '/account')

function SignIn() {
  const router = useRouter()
  const { redirect } = Route.useSearch()
  const [step, setStep] = useState<'email' | 'password' | 'forgot-sent'>('email')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pwRef = useRef<HTMLInputElement>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (step === 'email') {
      if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.')
      setStep('password')
      setTimeout(() => pwRef.current?.focus(), 50)
      return
    }
    const password = String(new FormData(e.currentTarget).get('password') ?? '')
    if (!password) return
    setBusy(true)
    try {
      await login(email.trim(), password)
      await router.invalidate()
      await router.navigate({ href: safeRedirect(redirect) })
    } catch (err) {
      const status = err instanceof AuthError ? err.status : undefined
      setError(
        status === 400 || status === 401 || status === 422
          ? 'Your Pear Account email or password was incorrect.'
          : /confirm/i.test(err instanceof Error ? err.message : '')
            ? 'Confirm your email first. Check your inbox for the link we sent.'
            : 'We couldn’t sign you in right now. Try again in a moment.',
      )
      setBusy(false)
    }
  }

  const forgot = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter your email address first.')
    setBusy(true)
    try {
      await requestPasswordRecovery(email.trim())
    } catch {
      /* Don't reveal whether the account exists */
    }
    setBusy(false)
    setStep('forgot-sent')
  }

  return (
    <div className="bg-white px-6 pt-14 pb-24 md:pt-20">
      <div className="mx-auto max-w-[480px] text-center">
        <Logo className="mx-auto h-14 w-14" />
        <h1 className="mt-6 text-[32px] font-semibold tracking-tight md:text-[40px]">Pear Account</h1>
        <p className="mt-2 text-[17px] text-[#6e6e73]">Manage your Pear Account, orders and devices.</p>

        <div className="mt-12">
          <h2 className="text-[24px] font-semibold">Sign in to Pear Store</h2>
          {step === 'forgot-sent' ? (
            <div className="mt-8 rounded-[18px] bg-[#f5f5f7] p-6 text-[15px]">
              <p className="font-semibold">Check your email.</p>
              <p className="mt-2 text-[#6e6e73]">If a Pear Account exists for {email}, we sent a link to reset its password.</p>
              <button onClick={() => setStep('password')} className="mt-4 text-[#0066cc] hover:underline">
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8" noValidate>
              <div className={`overflow-hidden rounded-[12px] border ${error ? 'border-[#e30000]' : 'border-[#86868b]'} focus-within:border-[#0071e3] focus-within:shadow-[0_0_0_3px_rgba(0,113,227,0.25)]`}>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (step === 'password') setStep('email')
                    }}
                    placeholder="Email"
                    aria-label="Email"
                    autoFocus
                    className="h-14 w-full px-4 pr-14 text-[17px] outline-none"
                  />
                  {step === 'email' && <SubmitArrow busy={busy} />}
                </div>
                {step === 'password' && (
                  <div className="relative border-t border-[#d2d2d7]">
                    <input ref={pwRef} type="password" name="password" autoComplete="current-password" placeholder="Password" aria-label="Password" className="h-14 w-full px-4 pr-14 text-[17px] outline-none" />
                    <SubmitArrow busy={busy} />
                  </div>
                )}
              </div>
              {error && (
                <p role="alert" className="mt-3 text-left text-[14px] text-[#e30000]">
                  {error}
                </p>
              )}
            </form>
          )}

          <div className="mt-10 space-y-3 text-[14px]">
            <p>
              <button onClick={forgot} disabled={busy} className="text-[#0066cc] hover:underline">
                Forgot password? ↗
              </button>
            </p>
            <p>
              Don’t have a Pear Account?{' '}
              <Link to="/account/create" className="text-[#0066cc] hover:underline">
                Create yours now. ↗
              </Link>
            </p>
          </div>
        </div>

        <FtuNotice className="mt-14 text-left" />
      </div>
    </div>
  )
}

function SubmitArrow({ busy }: { busy: boolean }) {
  return (
    <button
      type="submit"
      aria-label="Continue"
      className="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-[#86868b] text-[#86868b] hover:border-[#1d1d1f] hover:text-[#1d1d1f]"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
    </button>
  )
}
