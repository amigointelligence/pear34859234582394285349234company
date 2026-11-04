/** Route a local public image. Falls back to static file path when not hosted on Netlify CDN. */
export function cdn(src: string, _width?: number) {
  return src
}

/** srcset for responsive images. */
export function cdnSet(_src: string, _widths?: Array<number>) {
  return undefined
}
