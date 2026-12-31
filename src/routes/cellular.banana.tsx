import { createFileRoute } from '@tanstack/react-router'
import { ExploreLayout } from '@/components/ExploreLayout'
import { SmartLink } from '@/components/SmartLink'
import { products } from '@/data/site'

const BANANA_IDS = ['banana-13-pro', 'banana-13'] as const

export const Route = createFileRoute('/cellular/banana')({
  head: () => ({
    meta: [
      { title: 'Explore Banana - Pear' },
      { name: 'description', content: 'Explore Banana 13 Pro and Banana 13 on Pear Cellular.' },
    ],
  }),
  component: ExploreBananaPage,
})

function ExploreBananaPage() {
  const items = BANANA_IDS.map((id) => products.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  )

  return (
    <ExploreLayout
      title="Banana"
      items={items}
      extras={[
        { label: 'Accessories', href: 'https://payhip.com/b/0Krmb', icon: 'bag' },
        { label: 'Browse Plans', href: '/cellular/plans', icon: 'plans' },
      ]}
      showLineup={false}
      footer={
        <div className="mx-auto flex max-w-[1180px] justify-center px-6 pt-2 pb-20">
          <SmartLink
            href="https://bananainc.framer.website/phone"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#0071e3] px-7 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#0077ed]"
          >
            Explore All Banana
          </SmartLink>
        </div>
      }
    />
  )
}
