import { getPayload } from 'payload'
import { RichText } from '@payloadcms/richtext-lexical/react'

import {
  AboutContent,
  type AboutDownload,
  type AboutInterview,
  type AboutPortrait,
} from '@/components/about/AboutContent'
import { AboutHero, type AboutHeroImage } from '@/components/about/AboutHero'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import type { Download, Media } from '@/payload-types'
import config from '@/payload.config'
import { gozaar } from '@/styles/fonts'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'About',
  'Read composer Aftab Darvishi’s biography in English and Persian. Explore portraits, interviews and downloadable biography materials.',
  '/about',
)

export const dynamic = 'force-dynamic'

function hasRichTextContent(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false
  if (Array.isArray(node)) return node.some(hasRichTextContent)
  const value = node as Record<string, unknown>
  if (typeof value.text === 'string' && value.text.trim()) return true
  if (value.type === 'upload' && value.value) return true
  if (value.type === 'horizontalrule') return true
  return hasRichTextContent(value.root) || hasRichTextContent(value.children)
}

function youtubeVideoId(value: string | null | undefined) {
  if (!value?.trim()) return null

  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || null
    if (!['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) return null
    if (url.pathname === '/watch') return url.searchParams.get('v')

    const parts = url.pathname.split('/').filter(Boolean)
    return ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] || null : null
  } catch {
    return null
  }
}

export default async function AboutPage() {
  const payload = await getPayload({ config })
  const about = await payload.findGlobal({
    slug: 'about',
    depth: 1,
  })
  const heroImages = (about.heroImages || [])
    .flatMap<AboutHeroImage>((item, index) => {
      const image = typeof item.image === 'object' ? (item.image as Media) : null
      if (!image?.url) return []

      return [
        {
          alt: image.alt,
          height: image.height || 1200,
          id: item.id || `${image.id}-${index}`,
          label: item.adminLabel,
          src: image.url,
          width: image.width || 1600,
        },
      ]
    })
    .slice(0, 7)
  const portraits = (about.portraits || []).flatMap<AboutPortrait>((item, index) => {
    const original = typeof item.image === 'object' ? item.image : null
    if (!original?.url) return []

    const display = typeof item.displayImage === 'object' ? item.displayImage : null
    const image = display?.url ? display : original

    return [
      {
        alt: image.alt || original.alt,
        credit: item.credit,
        downloadable: item.allowDownload,
        downloadSrc: original.url,
        hasDisplayImage: image !== original,
        height: image.height || original.height || 1200,
        id: item.id || `${original.id}-${index}`,
        src: display?.url || original.url,
        width: image.width || original.width || 960,
      },
    ]
  })
  const interviews = (about.interviews || []).flatMap<AboutInterview>((item, index) => {
    const image = typeof item.image === 'object' ? (item.image as Media) : null
    const videoId = youtubeVideoId(item.link)
    const thumbnail =
      image?.url || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null)
    if (!thumbnail) return []

    return [
      {
        alt: image?.alt || item.title?.trim() || `Interview ${index + 1}`,
        height: image?.height || 360,
        id: item.id || `${videoId || 'interview'}-${index}`,
        link: item.link,
        newTab: item.newTab,
        src: thumbnail,
        text: item.text,
        title: item.title,
        width: image?.width || 480,
      },
    ]
  })

  function resolveDownload(
    relationship: number | Download | null | undefined,
    label: string | null | undefined,
  ): AboutDownload | null {
    const file = typeof relationship === 'object' ? relationship : null
    if (!file?.url || !label?.trim()) return null
    return { label, url: file.url }
  }

  const biographyDownload = resolveDownload(about.biographyDownload, about.biographyDownloadLabel)

  return (
    <main
      className={`${gozaar.variable} min-h-dvh bg-white text-primary-accent`}
      data-about-page
      data-hero-images={heroImages.length}
      data-interviews={about.interviews?.length || 0}
      data-portraits={about.portraits?.length || 0}
    >
      <SiteHeader currentPage="about" />
      <svg aria-hidden="true" className="pointer-events-none absolute size-0">
        <defs>
          <filter id="about-duotone" colorInterpolationFilters="linearRGB">
            <feColorMatrix
              type="matrix"
              values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
            />
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude="0.797" exponent="0.705" offset="0.117" />
              <feFuncG type="gamma" amplitude="0.296" exponent="0.705" offset="0.018" />
              <feFuncB type="gamma" amplitude="-0.277" exponent="0.705" offset="0.305" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      <AboutHero cycleSeconds={about.mobileCycleSeconds || 3} images={heroImages}>
        <AboutContent
          biographyDownload={biographyDownload}
          biographyEnglish={
            hasRichTextContent(about.biographyEnglish) && about.biographyEnglish ? (
              <RichText data={about.biographyEnglish} />
            ) : undefined
          }
          biographyPersian={
            hasRichTextContent(about.biographyPersian) && about.biographyPersian ? (
              <RichText data={about.biographyPersian} />
            ) : undefined
          }
          englishLabel={about.englishLabel}
          interviews={interviews}
          interviewsHeading={about.interviewsHeading}
          persianLabel={about.persianLabel}
          portraits={portraits}
          portraitsDownloadLabel={about.portraitsDownloadLabel?.trim() || ''}
        />
        <SiteFooter />
      </AboutHero>
    </main>
  )
}
