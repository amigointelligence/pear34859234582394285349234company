import { createFileRoute } from '@tanstack/react-router'
import { ExploreLayout } from '@/components/ExploreLayout'
import { SmartLink } from '@/components/SmartLink'
import { products } from '@/data/site'

const OPHONE_IDS = ['ophone-14-pro', 'ophone-14'] as const

export const Route = createFileRoute('/cellular/ophone')({
  head: () => ({
    meta: [
      { title: 'Explore oPhone - Pear' },
      { name: 'description', content: 'Explore oPhone 14 Pro and oPhone 14 on Pear Cellular.' },
    ],
  }),
  component: ExploreOPhonePage,
})

function ExploreOPhonePage() {
  const items = OPHONE_IDS.map((id) => products.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  )

  return (
    <ExploreLayout
      title="oPhone"
      items={items}
      extras={[
        { label: 'Accessories', href: 'https://payhip.com/orongeinc/maghold', icon: 'bag' },
        { label: 'Browse Plans', href: '/cellular/plans', icon: 'plans' },
      ]}
      showLineup={false}
      footer={
        <div className="mx-auto flex max-w-[1180px] justify-center px-6 pt-2 pb-20">
          <SmartLink
            href="https://payhip.com/orongeinc/phone"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#0071e3] px-7 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#0077ed]"
          >
            Explore All Orange
          </SmartLink>
        </div>
      }
    />
  )
}
