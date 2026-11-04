import { useRouter } from '@tanstack/react-router'
import { CheckCircle2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { updateUser } from '@netlify/identity'
import { useIdentity } from '@/lib/identity'

/** Handles links from Pear Account emails: confirmed sign-ups and password resets. */
export function AuthCallbacks() {
  const { callback, clearCallback } = useIdentity()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (callback && callback.type !== 'recovery') void router.invalidate()
  }, [callback])

  if (!callback) return null

  if (callback.type === 'recovery') {
    const submit = async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const f = new FormData(e.currentTarget)
      const pw = String(f.get('password') ?? '')
      if (pw.length < 8) return setError('Use at least 8 characters.')
      if (pw !== String(f.get('confirm') ?? '')) return setError('The passwords don’t match.')
      setBusy(true)
      try {
        await updateUser({ password: pw })
        clearCallback()
        await router.invalidate()
        await router.navigate({ to: '/account' })
      } catch {
        setError('We couldn’t reset your password. Request a new link and try again.')
        setBusy(false)
      }
    }
    return (
      <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 px-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="reset-title">
        <form onSubmit={submit} className="w-full max-w-[420px] rounded-[22px] bg-white p-8 shadow-2xl">
          <h2 id="reset-title" className="text-[24px] font-semibold">Reset your password</h2>
          <p className="mt-1 text-[14px] text-[#6e6e73]">Choose a new password for your Pear Account.</p>
          <div className="mt-6 space-y-3">
            <input name="password" type="password" autoComplete="new-password" placeholder="New password" aria-label="New password" required autoFocus className="h-12 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3]" />
            <input name="confirm" type="password" autoComplete="new-password" placeholder="Confirm new password" aria-label="Confirm new password" required className="h-12 w-full rounded-[12px] border border-[#86868b] px-4 text-[17px] outline-none focus:border-[#0071e3]" />
          </div>
          {error && <p role="alert" className="mt-3 text-[14px] text-[#e30000]">{error}</p>}
          <button disabled={busy} className="mt-6 w-full rounded-[12px] bg-[#0071e3] py-3 text-[17px] text-white hover:bg-[#0077ed] disabled:opacity-60">
            {busy ? 'Saving…' : 'Reset Password'}
          </button>
        </form>
      </div>
    )
  }

  const message = callback.type === 'confirmation' ? 'Your Pear Account is confirmed. You’re signed in.' : callback.type === 'email_change' ? 'Your Pear Account email was updated.' : 'You’re signed in to your Pear Account.'
  return (
    <div role="status" className="fade-in fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#1d1d1f] py-3 pr-3 pl-5 text-[14px] text-white shadow-xl">
      <CheckCircle2 className="h-5 w-5 text-[#30d158]" /> {message}
      <button onClick={clearCallback} aria-label="Dismiss" className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
