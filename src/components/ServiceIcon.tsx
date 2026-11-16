import { getService } from '@/data/subscriptions'
import { cdn } from '@/lib/img'

/**
 * Renders the circular brand icon from the Pear Services page (`/pearos/services`).
 * Each source asset uses a centered 534px circle inside a 720px-tall canvas, so
 * `object-cover scale-[1.36]` crops the outer padding cleanly to a full-bleed circle.
 */
export function ServiceIcon({
  serviceId,
  image,
  name,
  className = 'h-12 w-12',
  decorative = false,
}: {
  serviceId?: string
  image?: string
  name?: string
  className?: string
  decorative?: boolean
}) {
  const service = serviceId ? getService(serviceId) : undefined
  const src = image ?? service?.image ?? '/img/pear/65903d723796.png'
  const alt = decorative ? '' : (name ?? service?.name ?? 'Pear Service')

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
      aria-hidden={decorative || undefined}
    >
      <img
        src={cdn(src, 256)}
        alt={alt}
        className="h-full w-full scale-[1.36] object-cover"
        loading="lazy"
        decoding="async"
      />
    </span>
  )
}
