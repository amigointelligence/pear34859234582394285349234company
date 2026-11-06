import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'

import '../styles.css'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { BagProvider } from '@/lib/bag'
import { IdentityProvider } from '@/lib/identity'
import { AuthCallbacks } from '@/components/AuthCallbacks'

const siteName = 'Pear'
const siteDescription =
  'Discover the innovative world of Pear and shop PearPhone 11 Pro, PearPhone 11, PearPhone Mini, PearBook, PearPad, iPear, PearTag and more.'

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
})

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
