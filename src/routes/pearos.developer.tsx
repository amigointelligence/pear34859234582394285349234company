import { createFileRoute } from '@tanstack/react-router'
import {
  ChevronRight,
  Download,
  Headphones,
  Laptop,
  Settings,
  Smartphone,
  Sparkles,
  Speaker,
  Tablet,
  Tv,
} from 'lucide-react'
import { SmartLink } from '@/components/SmartLink'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/pearos/developer')({
  head: () => ({
    meta: [
      { title: 'Developer - Pear' },
      {
        name: 'description',
        content:
          'Learn Swipe to develop for Pear platforms, download Swipe device frames, join the free Pear Developer Program, and track current and beta releases.',
      },
    ],
  }),
  component: DeveloperPage,
})

const DEVICE_FRAMES_URL =
  'https://drive.google.com/drive/folders/1PhK0RozEf3s7fTFWrw4DVDRDYAz5mySj?usp=sharing'

const currentReleases = [
  { platform: 'PearPhone', build: 'pearOS 11.1', icon: Smartphone },
  { platform: 'Pear', build: 'pearOS 11.1', icon: Laptop },
  { platform: 'PearPad', build: 'pearOS 11.1', icon: Tablet },
  { platform: 'Pear TV', build: 'pearOS TV 1.1', icon: Tv },
  { platform: 'PearPod', build: 'PearPod Software 1.1', icon: Speaker },
  { platform: 'AirBuds', build: 'AirBuds Software 1.1', icon: Headphones },
]

const betaReleases = [
  { platform: 'PearPhone', build: 'pearOS 11.2 Beta 1', icon: Smartphone },
  { platform: 'Pear', build: 'pearOS 11.2 Beta 1', icon: Laptop },
  { platform: 'PearPad', build: 'pearOS 11.2 Beta 1', icon: Tablet },
  { platform: 'Pear TV', build: 'pearOS TV 1.2 Beta 1', icon: Tv },
  { platform: 'PearPod', build: 'PearPod Software 1.2 Beta 1', icon: Speaker },
  { platform: 'AirBuds', build: 'AirBuds Software 1.2 Beta 1', icon: Headphones },
]

const betaSteps = [
  {
    step: '1',
    title: 'Open Settings',
    detail: 'Launch the Settings app on your PearPhone, PearPad, Pear, or Pear TV.',
  },
  {
    step: '2',
    title: 'Go to General',
    detail: 'Scroll down and select General from the main Settings sidebar.',
  },
  {
    step: '3',
    title: 'Tap Software Update',
    detail: 'Open Software Update to view available system versions and update preferences.',
  },
  {
    step: '4',
    title: 'Select Update Types',
    detail: 'Tap Update Types to choose which software release channel your device follows.',
  },
  {
    step: '5',
    title: 'Choose the Beta Option',
    detail: 'Select Beta to enable Developer and OS Beta updates directly on your device.',
  },
]

function DeveloperPage() {
  return (
    <div className="bg-white text-[#1d1d1f]">
      {/* Hero: Hello, Developer & Swipe */}
      <section className="px-6 pt-16 pb-20 text-center md:pt-24 md:pb-28">
        <div className="mx-auto max-w-[920px]">
          <img
            src={cdn('/img/pear/developer-swipe.png', 600)}
            alt="Swipe programming language logo"
            width={432}
            height={375}
            className="mx-auto mb-8 h-24 w-auto object-contain md:h-28"
          />
          <h1 className="text-[40px] leading-[1.06] font-semibold tracking-[-0.02em] text-balance md:text-[64px]">
            Hello, Developer.
            <span className="mt-2 block text-[#6e6e73]">Learn Swipe to develop for Pear platforms.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[680px] text-[21px] leading-snug font-semibold text-[#1d1d1f] md:text-[26px]">
            Learn about how you can develop for Pear platforms
          </p>
          <div className="mx-auto mt-8 grid max-w-[820px] gap-4 text-left md:grid-cols-2">
            <div className="rounded-[24px] bg-[#f5f5f7] p-7">
              <p className="text-[13px] font-semibold tracking-wide text-[#0071e3] uppercase">Swipe 2.0</p>
              <p className="mt-2 text-[17px] leading-relaxed font-medium text-[#1d1d1f]">
                Swipe 2.0 is currently compatible with pearOS, orangeOS and PeelOS
              </p>
            </div>
            <div className="rounded-[24px] bg-[#f5f5f7] p-7">
              <p className="text-[13px] font-semibold tracking-wide text-[#6e6e73] uppercase">Built for Apps</p>
              <p className="mt-2 text-[17px] leading-relaxed text-[#1d1d1f]">
                Swipe is the programming language that powers pearOS along with all of the apps on the App Shop and the Pear native applications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Design and Develop for Pear — Device Frames */}
      <section className="bg-black px-6 py-20 text-center text-white md:py-28">
        <div className="mx-auto max-w-[820px]">
          <p className="text-[14px] font-semibold tracking-wide text-[#2997ff] uppercase">Design and Develop for Pear</p>
          <h2 className="mt-3 text-[36px] leading-[1.08] font-semibold tracking-[-0.015em] md:text-[56px]">
            Download Device Frames
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[19px] leading-relaxed text-[#d2d2d7] md:text-[22px]">
            Download our Swipe device frames and create apps for Pear platforms
          </p>
          <div className="mt-8 flex justify-center">
            <SmartLink
              href={DEVICE_FRAMES_URL}
              className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-7 py-3.5 text-[17px] leading-none font-medium text-white transition-colors hover:bg-[#0077ed]"
            >
              <Download className="h-4 w-4" />
              Download Frames
            </SmartLink>
          </div>
        </div>
      </section>

      {/* Join the Developer Program + Beta Instructions Panel */}
      <section className="bg-[#f5f5f7] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[920px]">
          <div className="text-center">
            <h2 className="text-[36px] leading-[1.08] font-semibold tracking-[-0.015em] md:text-[52px]">
              Join the Developer Program
            </h2>
            <p className="mx-auto mt-4 max-w-[680px] text-[19px] leading-relaxed text-[#6e6e73] md:text-[21px]">
              Join the free Pear Developer Program and get previews of software before they are officially released to test out new features and more.
            </p>
          </div>

          {/* Instructions Panel for turning on Betas */}
          <div className="mt-12 rounded-[28px] bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)] md:p-10">
            <div className="flex flex-col gap-3 border-b border-black/10 pb-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0071e3] text-white">
                  <Settings className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[22px] font-semibold tracking-tight text-[#1d1d1f]">
                    How to Turn On Betas
                  </h3>
                  <p className="text-[14px] text-[#6e6e73]">
                    Follow these steps on your Pear device to enable beta software updates.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#1d1d1f]">
                <span>Settings</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>General</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>Software Update</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>Update Types</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span className="font-semibold text-[#0071e3]">Beta</span>
              </div>
            </div>

            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {betaSteps.map((item) => (
                <li
                  key={item.step}
                  className="flex flex-col rounded-[18px] bg-[#f5f5f7] p-5"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#1d1d1f] text-[13px] font-semibold text-white">
                    {item.step}
                  </span>
                  <h4 className="mt-3 text-[16px] font-semibold text-[#1d1d1f]">{item.title}</h4>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#6e6e73]">{item.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Current Releases & OS Beta */}
      <section className="bg-white px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[1040px] space-y-16">
          {/* Current Releases */}
          <div>
            <div className="mb-8 text-center md:text-left">
              <h2 className="text-[32px] leading-[1.1] font-semibold tracking-[-0.015em] md:text-[44px]">
                Current Releases
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {currentReleases.map(({ platform, build, icon: Icon }) => (
                <div
                  key={platform}
                  className="flex items-center gap-4 rounded-[22px] bg-[#f5f5f7] p-6"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#1d1d1f] shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-[#6e6e73]">{platform}</p>
                    <p className="text-[19px] font-semibold tracking-tight text-[#1d1d1f]">{build}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* OS Beta */}
          <div>
            <div className="mb-8 flex flex-col items-center justify-between gap-3 md:flex-row md:items-end">
              <h2 className="text-[32px] leading-[1.1] font-semibold tracking-[-0.015em] md:text-[44px]">
                OS Beta
              </h2>
              <SmartLink
                href="/pearos"
                className="text-[17px] font-medium text-[#0066cc] hover:underline"
              >
                Learn what&apos;s new in pearOS ›
              </SmartLink>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {betaReleases.map(({ platform, build, icon: Icon }) => (
                <div
                  key={platform}
                  className="flex items-center gap-4 rounded-[22px] bg-[#1d1d1f] p-6 text-white"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#2997ff]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-[#a1a1a6]">{platform}</p>
                    <p className="text-[19px] font-semibold tracking-tight text-white">{build}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Intelligence: ChatNeo Releases */}
      <section className="bg-[#f5f5f7] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[920px]">
          <div className="text-center">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#0071e3] shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
              <Sparkles className="h-6 w-6" />
            </span>
            <h2 className="text-[36px] leading-[1.08] font-semibold tracking-[-0.015em] md:text-[52px]">
              Intelligence
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-[24px] bg-white p-8 shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
              <h3 className="text-[14px] font-semibold tracking-wide text-[#6e6e73] uppercase">
                Current Release
              </h3>
              <p className="mt-2 text-[28px] font-semibold tracking-tight text-[#1d1d1f] md:text-[32px]">
                ChatNeo 1.1
              </p>
            </div>
            <div className="rounded-[24px] bg-[#1d1d1f] p-8 text-white shadow-[0_2px_16px_rgba(0,0,0,0.12)]">
              <h3 className="text-[14px] font-semibold tracking-wide text-[#2997ff] uppercase">
                Beta Release
              </h3>
              <p className="mt-2 text-[28px] font-semibold tracking-tight text-white md:text-[32px]">
                ChatNeo Beta 1.2
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
