/** Route a local public image through the Netlify Image CDN (animated GIFs are served as-is). */
export function cdn(src: string, width: number) {
  if (src.endsWith('.gif')) return src
  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&fm=webp`
}

/** srcset for responsive images through the Netlify Image CDN. */
export function cdnSet(src: string, widths: Array<number>) {
  if (src.endsWith('.gif')) return undefined
  return widths.map((w) => `${cdn(src, w)} ${w}w`).join(', ')
}
