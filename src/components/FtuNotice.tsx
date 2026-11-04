import { Info } from 'lucide-react'

/** Reminder that Pear and every purchase on this site belong to the Fictional Tech Universe. */
export function FtuNotice({ className = '', compact }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <p className={`text-[12px] text-[#6e6e73] ${className}`}>
        Pear is part of the <span className="font-semibold">Fictional Tech Universe (FTU)</span>. Products, orders and deliveries are pretend. You’re never charged and nothing is shipped.
      </p>
    )
  }
  return (
    <div className={`flex gap-3 rounded-[18px] bg-[#f5f5f7] p-5 text-[13px] leading-relaxed text-[#424245] ${className}`}>
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0071e3]" />
      <p>
        <span className="font-semibold text-[#1d1d1f]">Welcome to the Fictional Tech Universe (FTU).</span> Pear is a fictional company, and your Pear Account is
        for this FTU experience only. You’re not really buying anything: no payment is taken, no real products exist and nothing is shipped. Orders,
        tracking and devices are shown for fun.
      </p>
    </div>
  )
}
