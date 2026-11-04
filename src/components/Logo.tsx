import { cdn } from '@/lib/img'

/** The Pear logo from the original site. */
export function Logo({ className = 'h-5 w-5' }: { className?: string }) {
  return <img src={cdn('/img/pear/logo.png', 96)} alt="" aria-hidden="true" width={20} height={20} className={`object-contain ${className}`} />
}
