import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { getPage } from '@/content'
import { PageSections } from '@/components/PageSections'
import { ExploreLayout, type ExploreExtraLink } from '@/components/ExploreLayout'
import { categoryLandings, pageTitles, products, type CategoryId } from '@/data/site'

/** Category menus that link straight to an existing "Explore" page on the original site. */
const aliases: Record<string, string> = {
  home: '/',
  pear: '/pear/explore-all-pear',
  phone: '/phone/explore-pearphone',
}

/**
 * Content pages rendered with the Explore layout. `skip` is how many leading content sections
 * (title and product tiles) the layout replaces; the rest render below it.
 */
const explorePages: Record<string, { category: CategoryId; title: string; tagline?: string; skip: number; extras: Array<ExploreExtraLink> }> = {
  'pear/explore-all-pear': {
    category: 'pear',
    title: 'Pear',
    tagline: 'Explore the lineup of revolutionary personal computers.',
    skip: 3,
    extras: [
      { label: 'Accessories', href: '/accessories' },
      { label: 'Shop Pear', href: '/store' },
    ],
  },
  'phone/explore-pearphone': {
    category: 'phone',
    title: 'PearPhone',
    skip: 3,
    extras: [
      { label: 'Accessories', href: '/accessories' },
      { label: 'Shop PearPhone', href: '/store' },
    ],
  },
  'audio-home': {
    category: 'audio-home',
    title: 'Audio & Home',
    tagline: 'Sound in colour. Cinematic entertainment for every room.',
    skip: 1,
    extras: [
      { label: 'Accessories', href: '/accessories' },
      { label: 'Shop Audio & Home', href: '/store' },
    ],
  },
}

export const Route = createFileRoute('/$')({
  loader: ({ params }) => {
    const slug = (params._splat ?? '').replace(/^\/+|\/+$/g, '').toLowerCase()
    if (aliases[slug]) throw redirect({ href: aliases[slug], statusCode: 301 })
    const landing = categoryLandings[slug]
    if (landing) return { slug, title: landing.title, landing }
    const page = getPage(slug)
    if (!page) throw notFound()
    return { slug, title: pageTitles[slug] ?? 'Pear', page }
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.title === 'Pear' ? 'Pear' : `${loaderData.title} - Pear` }] : [],
  }),
  component: ContentPage,
})

function ContentPage() {
  const data = Route.useLoaderData()
  if ('landing' in data && data.landing) {
    const { landing } = data
    return (
      <ExploreLayout
        title={landing.title}
        tagline={landing.tagline}
        items={products.filter((p) => p.category === landing.category)}
        extras={[{ label: `Shop ${landing.title}`, href: '/store' }]}
      />
    )
  }
  const explore = explorePages[data.slug]
  if (explore) {
    return (
      <ExploreLayout
        key={data.slug}
        title={explore.title}
        tagline={explore.tagline}
        items={products.filter((p) => p.category === explore.category)}
        extras={explore.extras}
        sections={data.page!.sections.slice(explore.skip)}
      />
    )
  }
  return <PageSections key={data.slug} sections={data.page!.sections} pageSlug={data.slug} />
}
