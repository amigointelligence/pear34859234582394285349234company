import { HeadContent, Link, Scripts, createRootRoute, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'

import '../styles.css'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { BagProvider } from '@/lib/bag'
import { IdentityProvider } from '@/lib/identity'
import { AuthCallbacks } from '@/components/AuthCallbacks'

const siteName = 'Pear'
const siteDescription =
  'Discover the innovative world of Pear and shop PearPhone 11 Pro, PearPhone 11, PearPhone Mini, PearBook, PearPad, iPear, PearTag and more.'

const CHUNK_RELOAD_KEY = 'pear-chunk-reload-attempted'

function isChunkLoadError(error: unknown): boolean {
  const msg = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? '')
  return /importing a module script failed|failed to fetch dynamically imported module|chunkloaderror|error loading dynamically imported module|load failed/i.test(
    msg,
  )
}

function tryRecoverChunkReload(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const key = `${CHUNK_RELOAD_KEY}:${window.location.pathname}`
    if (window.sessionStorage.getItem(key)) return false
    window.sessionStorage.setItem(key, '1')
    window.location.reload()
    return true
  } catch {
    return false
  }
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: siteName },
      { name: 'description', content: siteDescription },
      { property: 'og:title', content: siteName },
      { property: 'og:description', content: siteDescription },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: '/img/pear/logo.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'theme-color', content: '#fafafc' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' },
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'icon', type: 'image/png', href: '/img/pear/logo.png' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
    scripts: [{ children: "document.documentElement.classList.add('js')" }],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
  errorComponent: RouteError,
})

function RouteError({ error, reset }: ErrorComponentProps) {
  const chunkError = isChunkLoadError(error)

  useEffect(() => {
    if (chunkError) {
      tryRecoverChunkReload()
    }
  }, [chunkError])

  return (
    <div className="px-6 py-36 text-center">
      <h1 className="text-[36px] font-semibold tracking-tight md:text-[52px]">
        {chunkError ? 'Updating the page…' : 'Something went wrong.'}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-[17px] text-[#6e6e73]">
        {chunkError
          ? 'A newer version of this page is available. Reload to continue.'
          : 'Please reload the page or return home.'}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              try {
                window.sessionStorage.removeItem(`${CHUNK_RELOAD_KEY}:${window.location.pathname}`)
              } catch {
                /* ignore storage errors */
              }
              window.location.reload()
            } else {
              reset()
            }
          }}
          className="rounded-full bg-[#0071e3] px-7 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
        >
          Reload page
        </button>
        <Link
          to="/"
          onClick={() => reset()}
          className="rounded-full border border-[#d2d2d7] px-7 py-3 text-[15px] font-medium text-[#1d1d1f] transition-colors hover:border-[#86868b]"
        >
          Go to Pear home
        </Link>
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="px-6 py-40 text-center">
      <h1 className="text-[40px] font-semibold tracking-tight md:text-[56px]">This page can’t be found.</h1>
      <p className="mt-3 text-[19px] text-[#6e6e73]">The page you’re looking for may have moved.</p>
      <div className="mt-6 flex justify-center gap-6 text-[17px]">
        <Link to="/" className="text-[#0066cc] hover:underline">Go to Pear home ›</Link>
        <Link to="/store" className="text-[#0066cc] hover:underline">Visit the Store ›</Link>
      </div>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const onPreloadError = (event: Event) => {
      if (tryRecoverChunkReload()) {
        event.preventDefault()
      }
    }
    window.addEventListener('vite:preloadError', onPreloadError)
    return () => window.removeEventListener('vite:preloadError', onPreloadError)
  }, [])

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <IdentityProvider>
          <BagProvider>
            <div className="bg-[#1d1d1f] px-4 py-2 text-center text-[12px] text-[#d2d2d7]">
              Pear is part of the <span className="font-semibold text-white">Fictional Tech Universe (FTU)</span>. Nothing here is really for sale, and you’re never charged.
            </div>
            <Nav />
            <main>{children}</main>
            <Footer />
            <AuthCallbacks />
          </BagProvider>
        </IdentityProvider>
        <Scripts />
      </body>
    </html>
  )
}
