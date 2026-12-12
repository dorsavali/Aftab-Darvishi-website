import { getPayload } from 'payload'

import { NewsExplorer, type PressItem } from '@/components/news/NewsExplorer'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { newsSummary } from '@/lib/news-summary'
import config from '@/payload.config'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'News',
  'Follow Aftab Darvishi’s concerts and performances, browse past events, and explore the latest press coverage and interviews.',
  '/news',
)

export const dynamic = 'force-dynamic'

export default async function NewsPage() {
  const payload = await getPayload({ config })
  const news = await payload.findGlobal({ slug: 'news', depth: 1 })
  const press = (news.press || []).flatMap<PressItem>((item, index) => {
    const image = typeof item.image === 'object' ? item.image : null
    if (!image?.url) return []
    return [
      {
        id: item.id || `press-${index}`,
        date: item.date,
        summary: newsSummary(item.body),
        body: item.body,
        link:
          item.link?.label?.trim() && item.link.url?.trim()
            ? { label: item.link.label.trim(), url: item.link.url.trim() }
            : null,
        image: {
          src: image.url,
          alt: image.alt,
          width: image.width || 1200,
          height: image.height || 900,
        },
      },
    ]
  })
  return (
    <main className="flex min-h-dvh flex-col bg-white text-primary-accent">
      <SiteHeader currentPage="news" />
      <NewsExplorer
        concerts={(news.concerts || []).map((item, index) => ({
          ...item,
          id: item.id || `concert-${index}`,
        }))}
        press={press}
        concertsHeading={news.concertsHeading}
        pressHeading={news.pressHeading}
      />
      <SiteFooter />
    </main>
  )
}
