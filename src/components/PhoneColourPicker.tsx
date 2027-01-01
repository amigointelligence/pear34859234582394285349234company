import { useState } from 'react'
import { cdn } from '@/lib/img'

export interface ColourOption {
  id: string
  label: string
  swatch: string
  image: string
  description: string
  note?: string
}

export const PEARPHONE_11_PRO_COLOURS: Array<ColourOption> = [
  {
    id: 'sunset',
    label: 'Sunset',
    swatch: '#f0641f',
    image: '/img/pear/colours/11-pro-sunset.png',
    description:
      'An energetic burst of vivid warmth. Precision-etched matte glass infused with deep volcanic orange hues and framed by polished surgical-grade stainless steel.',
  },
  {
    id: 'glacier',
    label: 'Glacier',
    swatch: '#dbe6f2',
    image: '/img/pear/colours/11-pro-glacier.png',
    description:
      'Clean, crystalline serenity. A frosted pearl-blue back that softly refracts ambient studio light, surrounded by a luminous mirror-polished steel band.',
  },
  {
    id: 'goth',
    label: 'Goth',
    swatch: '#2a2a2d',
    image: '/img/pear/colours/11-pro-goth.png',
    description:
      'Pure obsidian depth. Deep midnight-black textured matte glass engineered to resist reflections and smudges, paired with physical vapor-deposited dark steel.',
  },
]

export const PEARPHONE_11_COLOURS: Array<ColourOption> = [
  {
    id: 'lemon',
    label: 'Lemon',
    swatch: '#ffd978',
    image: '/assets/aistudio/PearPhone_11_-_Lemon_90e3bc6a.png',
    description:
      'Sunlit, vibrant, and effortlessly bright. A soft citrus-tinted finish framed by aerospace-grade aluminum that gives PearPhone 11 a fresh pop of personality.',
    note: 'Pre-order now · Available for purchase January 8',
  },
  {
    id: 'cloud-pink',
    label: 'Cloud Pink',
    swatch: '#f3c3d6',
    image: '/img/pear/colours/11-cloud-pink.png',
    description:
      'Soft pastel warmth with a smooth, inviting finish designed to catch gentle everyday light.',
  },
  {
    id: 'mint-green',
    label: 'Mint Green',
    swatch: '#bfe5c9',
    image: '/img/pear/colours/11-mint-green.png',
    description:
      'Crisp, breezy pastel green paired with matching contoured edges for a light, modern look.',
  },
  {
    id: 'navy',
    label: 'Navy',
    swatch: '#1e2d5c',
    image: '/img/pear/colours/11-navy.png',
    description:
      'Deep classic blue with rich colour depth that feels polished in any setting.',
  },
  {
    id: 'space-grey',
    label: 'Space Grey',
    swatch: '#55575c',
    image: '/img/pear/colours/11-space-grey.png',
    description:
      'Understated charcoal precision with a sleek, timeless matte feel.',
  },
]

export function PhoneColourPicker({
  colours = PEARPHONE_11_PRO_COLOURS,
  modelName = 'PearPhone 11 Pro',
  eyebrow = 'Signature Finishes',
  heading = 'Explore the colours of Pro.',
  subtitle = 'Three distinct personalities forged from custom-formulated textured matte glass and surgical-grade stainless steel.',
  materials = ['Matte textured glass', 'Stainless steel band', 'Ceramic shield'],
  initialId,
}: {
  colours?: Array<ColourOption>
  modelName?: string
  eyebrow?: string
  heading?: string
  subtitle?: string
  materials?: Array<string>
  initialId?: string
} = {}) {
  const [selectedId, setSelectedId] = useState<string>(initialId ?? colours[0]?.id ?? '')
  const current = colours.find((c) => c.id === selectedId) ?? colours[0]

  return (
    <section
      aria-label={`${modelName} Colour Showcase`}
      className="relative overflow-hidden bg-[#f5f5f7] py-16 text-[#1d1d1f] md:py-24"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="mb-10 text-center lg:mb-14">
          <p className="text-[14px] font-semibold tracking-wider text-[#bf4800] uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-[32px] leading-tight font-semibold tracking-tight md:text-[44px]">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[17px] text-[#6e6e73] md:text-[19px]">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          {/* Left: Device Image Preview */}
          <div className="flex flex-col items-center">
            <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[28px] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.05)] md:p-12">
              <img
                key={current.id}
                src={cdn(current.image, 1400)}
                alt={`${modelName} in ${current.label}`}
                loading="eager"
                className="max-h-full max-w-full object-contain transition-all duration-300 ease-out animate-in fade-in zoom-in-95"
              />
            </div>
            <p className="mt-4 text-[14px] text-[#6e6e73]">
              {modelName} shown in <span className="font-medium text-[#1d1d1f]">{current.label}</span>
            </p>
          </div>

          {/* Right: Store-identical Colour Picker Tool */}
          <div className="flex flex-col justify-center rounded-[24px] bg-white/70 p-8 backdrop-blur-sm md:p-10 lg:bg-transparent lg:p-0">
            <div className="space-y-4">
              <h3 className="text-[24px] font-semibold tracking-tight text-[#1d1d1f] md:text-[28px]">
                Choose your finish.
              </h3>
              <p className="text-[17px] text-[#1d1d1f]">
                Colour <span className="font-semibold text-[#1d1d1f]">– {current.label}</span>
              </p>
              {current.note && (
                <p className="text-[14px] font-medium text-[#0066cc]">{current.note}</p>
              )}

              {/* Exact Store Swatch Buttons */}
              <div
                className="flex flex-wrap items-center gap-4 pt-2"
                role="radiogroup"
                aria-label={`${modelName} Colour Selection`}
              >
                {colours.map((option) => {
                  const isSelected = selectedId === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={option.label}
                      title={option.label}
                      onClick={() => setSelectedId(option.id)}
                      className={`grid h-12 w-12 place-items-center rounded-full transition-all focus:outline-none ${
                        isSelected
                          ? 'ring-2 ring-[#0071e3] ring-offset-2 ring-offset-[#f5f5f7]'
                          : 'hover:ring-2 hover:ring-[#86868b] hover:ring-offset-2 hover:ring-offset-[#f5f5f7]'
                      }`}
                    >
                      <span
                        className="block h-10 w-10 rounded-full shadow-[inset_0_-2px_4px_rgba(0,0,0,0.22),inset_0_2px_3px_rgba(255,255,255,0.6)]"
                        style={{ backgroundColor: option.swatch }}
                      />
                    </button>
                  )
                })}
              </div>

              {/* Editorial Description of the finish */}
              <div className="mt-6 border-t border-black/[0.08] pt-6">
                <p className="text-[15px] leading-relaxed text-[#515154]">
                  {current.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#6e6e73]">
                  {materials.map((m, i) => (
                    <span key={m} className="inline-flex items-center gap-6">
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <span>{m}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
