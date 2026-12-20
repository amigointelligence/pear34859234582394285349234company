import { Link, createFileRoute } from '@tanstack/react-router'
import { FtuNotice } from '@/components/FtuNotice'

export const Route = createFileRoute('/pearcare')({
  head: () => ({
    meta: [
      { title: 'PearCare - Pear' },
      {
        name: 'description',
        content:
          'PearCare offers 24/7 support for your devices. Get quick repairs for drops and spills, replacements if lost or stolen, and priority communication.',
      },
    ],
  }),
  component: PearCarePage,
})

function PearCarePage() {
  return (
    <div className="bg-white text-black">
      {/* Hero section */}
      <section className="mx-auto max-w-[1160px] px-6 pt-12 pb-8 text-center md:pt-16 md:pb-12">
        <h1 className="text-[36px] leading-[1.15] font-semibold tracking-tight md:text-[48px]">
          Handeled with
        </h1>
        <p className="mt-2 text-[64px] leading-[1.02] font-semibold tracking-tight sm:text-[84px] md:text-[108px]">
          PearCare
        </p>
        <h2 className="mt-6 text-[20px] leading-snug font-normal md:text-[25px]">
          Get now for PearPhone, Pear and PearPad
        </h2>
        <p className="mx-auto mt-10 max-w-[980px] text-[19px] leading-[1.45] font-normal md:text-[25px]">
          PearCare offers 24/7 support for your devices. Get quick repairs for drops and spills. A replacment for your
          PearPhone, Pear or PearPad if they are lost or stolen and priority communication with us when you need it.
        </p>

        <div className="mt-10 md:mt-14">
          <img
            src="/img/pearcare/devices-grid.png"
            alt="PearBook, PearPad, iPear, and PearPhone 11 Pro covered by PearCare"
            className="mx-auto w-full max-w-[1154px] object-contain"
          />
        </div>
      </section>

      {/* Coverage for accidents */}
      <section className="mx-auto max-w-[1040px] px-6 pt-10 pb-16 md:pt-14 md:pb-20">
        <img
          src="/img/pearcare/cracked-dropped-broken.png"
          alt="Cracked, Dropped, Broken"
          className="mx-auto w-full max-w-[760px] object-contain"
        />
        <div className="mx-auto mt-4 max-w-[760px] text-left">
          <h2 className="text-[34px] leading-[1.15] font-semibold tracking-tight md:text-[46px]">
            Coverage for accidents.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-[#212121]">
            Cover your Pear product if it has been damaged in any way. Turn to us 24/7 when accidents happen. Get quick
            Pear-certified repairs and even have many issues solved the same say
          </p>
        </div>
      </section>

      {/* No charge for replacements */}
      <section className="mx-auto max-w-[1040px] px-6 pt-4 pb-16 md:pb-20">
        <img
          src="/img/pearcare/battery-100.png"
          alt="100% battery health guarantee"
          className="mx-auto w-full max-w-[760px] object-contain"
        />
        <div className="mx-auto mt-4 max-w-[760px] text-left">
          <h2 className="text-[34px] leading-[1.15] font-semibold tracking-tight md:text-[46px]">
            No charge for replacments.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-[#212121]">
            Experience Extended Coverage, built in. PearCare offers battery replacments at no extra cost if your device
            is down 80% left in battery life.
          </p>
        </div>
      </section>

      {/* Divider + Peace of mind section */}
      <section className="mx-auto max-w-[1160px] px-6 pb-20 md:pb-24">
        <hr className="border-t border-black/15" />

        <div className="mt-10 grid items-center gap-8 md:mt-14 md:grid-cols-2 md:gap-12">
          <div className="text-left">
            <h2 className="text-[34px] leading-[1.12] font-semibold tracking-tight md:text-[46px]">
              Peace of mind, with every plan.
            </h2>
            <p className="mt-5 max-w-[500px] text-[15px] leading-relaxed text-[#212121]">
              Click the button below and open our store and browse through compatible plans with your Pear device.
              Cover all of your devices incase of accidental damage or if it is lost or stolen.
            </p>
          </div>
          <div className="flex justify-center md:justify-end">
            <img
              src="/img/pearcare/pearcare-logo-red.png"
              alt="PearCare logo"
              className="w-full max-w-[560px] object-contain"
            />
          </div>
        </div>

        {/* Shop PearCare Plans button */}
        <div className="mt-14 text-center md:mt-16">
          <Link
            to="/buy/pearcare"
            className="inline-flex w-full max-w-[560px] items-center justify-center rounded-[4px] bg-black px-8 py-3 text-[15px] font-medium text-white transition hover:bg-[#222]"
          >
            Shop PearCare Plans
          </Link>
          <p className="mt-4 text-[14px]">
            Already own a Pear device?{' '}
            <Link to="/buy/pearcare" search={{ target: 'existing' }} className="text-[#0066cc] hover:underline">
              Add PearCare to your existing devices ›
            </Link>
          </p>
          <FtuNotice compact className="mt-8" />
        </div>
      </section>
    </div>
  )
}
