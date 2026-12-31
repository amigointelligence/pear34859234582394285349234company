import { useRouter } from '@tanstack/react-router'
import { Check, Signal } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  cellularPlans,
  formatMonthly,
  getCellularPlan,
  type CellularPlanId,
} from '@/data/cellular'
import type { AccountDevice } from '@/lib/account'
import { updateDevicePlanFn } from '@/lib/devicePlans'

type Mode = 'view' | 'pick' | 'confirm-remove'

export function AccountDevicePlanPanel({ device }: { device: AccountDevice }) {
  const router = useRouter()
  const activePlan = getCellularPlan(device.cellularPlan?.planId)
  const [mode, setMode] = useState<Mode>('view')
  const [selectedPlanId, setSelectedPlanId] = useState<CellularPlanId>(
    device.cellularPlan?.planId ?? 'plus',
  )
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Reset editor state when the user selects a different device.
  useEffect(() => {
    setMode('view')
    setSelectedPlanId(device.cellularPlan?.planId ?? 'plus')
    setFeedback(null)
  }, [device.serial, device.cellularPlan?.planId])

  const submitPlan = async () => {
    const action = activePlan ? 'change' : 'add'
    setBusy(true)
    setFeedback(null)
    try {
      await updateDevicePlanFn({
        data: {
          serial: device.serial,
          action,
          planId: selectedPlanId,
        },
      })
      const next = getCellularPlan(selectedPlanId)
      await router.invalidate()
      setMode('view')
      setFeedback({
        type: 'success',
        text:
          action === 'add'
            ? `Pear Cellular ${next?.name ?? selectedPlanId} (${formatMonthly(next?.monthlyCents ?? 0)}) was added to ${device.name}.`
            : `Your ${device.name} plan was changed to Pear Cellular ${next?.name ?? selectedPlanId}.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'We couldn’t update your Pear Cellular plan. Try again.',
      })
    } finally {
      setBusy(false)
    }
  }

  const removePlan = async () => {
    setBusy(true)
    setFeedback(null)
    try {
      await updateDevicePlanFn({
        data: {
          serial: device.serial,
          action: 'remove',
        },
      })
      await router.invalidate()
      setMode('view')
      setFeedback({
        type: 'success',
        text: `Your Pear Cellular plan was removed from ${device.name}.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'We couldn’t remove your Pear Cellular plan. Try again.',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-6 border-t border-black/10 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f8ea] text-[#158a24]">
            <Signal className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-[16px] font-semibold text-[#1d1d1f]">Pear Cellular Plan</h4>
            <p className="text-[13px] text-[#6e6e73]">
              {activePlan
                ? 'Change your monthly tier or remove cellular service anytime with no contract.'
                : 'Add a no-contract Pear Cellular plan to this device.'}
            </p>
          </div>
        </div>

        {activePlan && mode === 'view' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedPlanId(activePlan.id)
                setFeedback(null)
                setMode('pick')
              }}
              className="rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0077ed]"
            >
              Change Plan
            </button>
            <button
              type="button"
              onClick={() => {
                setFeedback(null)
                setMode('confirm-remove')
              }}
              className="rounded-full border border-[#d2d2d7] bg-white px-4 py-1.5 text-[13px] font-medium text-[#b91c1c] transition-colors hover:border-[#b91c1c]"
            >
              Remove Plan
            </button>
          </div>
        )}

        {!activePlan && mode === 'view' && (
          <button
            type="button"
            onClick={() => {
              setSelectedPlanId('plus')
              setFeedback(null)
              setMode('pick')
            }}
            className="rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0077ed]"
          >
            Add Plan
          </button>
        )}
      </div>

      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-[12px] px-4 py-2.5 text-[13px] ${
            feedback.type === 'success'
              ? 'bg-[#e8f5ec] text-[#1d8e3e]'
              : 'bg-[#fff2f2] text-[#e30000]'
          }`}
        >
          {feedback.text}
        </p>
      )}

      {mode === 'view' && activePlan && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[14px] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold text-[#1d1d1f]">
                Pear Cellular {activePlan.name}
              </span>
              <span className="rounded-full bg-[#e8f8ea] px-2 py-0.5 text-[11px] font-semibold text-[#158a24]">
                {activePlan.network}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#6e6e73]">
              {activePlan.data} · {activePlan.hotspot} · {activePlan.roaming}
            </p>
          </div>
          <p className="text-[18px] font-semibold text-[#1d1d1f]">
            {formatMonthly(activePlan.monthlyCents)}
          </p>
        </div>
      )}

      {mode === 'view' && !activePlan && (
        <div className="mt-4 rounded-[14px] border border-dashed border-[#d2d2d7] bg-white/80 p-4 text-[14px] text-[#6e6e73]">
          No Pear Cellular plan is currently assigned to this {device.name}.
        </div>
      )}

      {mode === 'pick' && (
        <div className="mt-4">
          <div
            role="radiogroup"
            aria-label={`Choose Pear Cellular plan for ${device.name}`}
            className="grid gap-3 sm:grid-cols-3"
          >
            {cellularPlans.map((plan) => {
              const selected = selectedPlanId === plan.id
              const isCurrent = activePlan?.id === plan.id
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`flex flex-col rounded-[14px] border bg-white p-4 text-left transition ${
                    selected
                      ? 'border-[#0071e3] shadow-[0_0_0_1px_#0071e3]'
                      : 'border-[#d2d2d7] hover:border-[#86868b]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-[#1d1d1f]">{plan.name}</span>
                    {selected ? (
                      <Check className="h-4 w-4 text-[#0071e3]" aria-hidden="true" />
                    ) : (
                      <span className="text-[11px] font-semibold text-[#158a24]">{plan.network}</span>
                    )}
                  </div>
                  <span className="mt-1 text-[17px] font-semibold text-[#1d1d1f]">
                    {formatMonthly(plan.monthlyCents)}
                  </span>
                  <span className="mt-1 text-[12px] text-[#6e6e73]">
                    {plan.network} · {plan.data}
                  </span>
                  <span className="mt-0.5 text-[12px] text-[#86868b]">{plan.hotspot}</span>
                  {isCurrent && (
                    <span className="mt-2 inline-block text-[11px] font-semibold text-[#0066cc]">
                      Current plan
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy || (activePlan ? selectedPlanId === activePlan.id : false)}
              onClick={submitPlan}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0077ed] disabled:opacity-50"
            >
              {busy
                ? 'Saving…'
                : activePlan
                  ? 'Save Plan Change'
                  : `Add ${getCellularPlan(selectedPlanId)?.name ?? ''} Plan`}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setMode('view')}
              className="rounded-full border border-[#d2d2d7] bg-white px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {mode === 'confirm-remove' && activePlan && (
        <div className="mt-4 rounded-[14px] border border-[#f5c2c2] bg-[#fff5f5] p-4">
          <p className="text-[14px] font-semibold text-[#1d1d1f]">
            Remove Pear Cellular {activePlan.name} from {device.name}?
          </p>
          <p className="mt-1 text-[13px] text-[#6e6e73]">
            There are no cancellation fees or contracts. You can add a plan back anytime from your Pear Account.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={removePlan}
              className="rounded-full bg-[#b91c1c] px-4 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#991b1b] disabled:opacity-50"
            >
              {busy ? 'Removing…' : 'Confirm Removal'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setMode('view')}
              className="rounded-full border border-[#d2d2d7] bg-white px-4 py-1.5 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5 disabled:opacity-50"
            >
              Keep Plan
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
