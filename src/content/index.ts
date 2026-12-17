/**
 * Pear site content, transferred from the original Pear Google Site.
 * Each page is a list of sections; each section is an ordered list of blocks
 * (headings, paragraphs, images and buttons) rendered by <PageSections />.
 */
import data from './pages.json'

export type Tone = 'clear' | 'light' | 'dark' | 'mixed'

export interface InlineLink {
  text: string
  href: string
}

export type Block =
  | { type: 'h'; text: string; size?: 'xl'; links?: Array<InlineLink> }
  | { type: 'h3'; text: string; links?: Array<InlineLink> }
  | { type: 'p'; text: string; links?: Array<InlineLink> }
  | { type: 'img'; src: string; w: number; h: number; tone: Tone; alt: string }
  | { type: 'button'; label: string; href: string }
  | { type: 'embed'; src: string }

export interface Section {
  bg?: { src: string; mean: number }
  /** 'event': full-bleed artwork with the text set over it; 'poster': full-bleed artwork with baked-in text and CTA button below it. */
  layout?: 'event' | 'poster'
  blocks: Array<Block>
}

export interface PageContent {
  sections: Array<Section>
}

export const pages = (data as unknown as { pages: Record<string, PageContent> }).pages

export function getPage(slug: string): PageContent | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '')
  return Object.prototype.hasOwnProperty.call(pages, clean) ? pages[clean] : undefined
}
