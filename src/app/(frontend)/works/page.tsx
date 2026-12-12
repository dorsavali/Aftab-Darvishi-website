import { getPayload } from 'payload'

import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { type WorkImage, type WorkItem, WorksExplorer } from '@/components/works/WorksExplorer'
import type { Media, Work } from '@/payload-types'
import config from '@/payload.config'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'Works',
  'Explore compositions by Aftab Darvishi for orchestra, ensemble, opera, dance, theatre and film. Listen to recordings and request scores.',
  '/works',
)

export const dynamic = 'force-dynamic'

type PayloadWork = NonNullable<Work['works']>[number]

function mediaImage(value: number | Media | null | undefined): WorkImage | null {
  const image = typeof value === 'object' ? value : null
  if (!image?.url) return null
  return {
    alt: image.alt,
    height: image.height || 1200,
    src: image.url,
    width: image.width || 1200,
  }
}

function requestScoreLink(work: PayloadWork): WorkItem['requestScore'] {
  const request = work.requestScore
  const label = request?.label?.trim()
  if (!label) return null
  if (request?.method === 'publisher' && request.publisherUrl?.trim()) {
    return { href: request.publisherUrl, label }
  }
  if (request?.method === 'email' && request.emailTo?.trim()) {
    const subject = (request.emailSubject?.trim() || 'Score request: [Title]').replaceAll(
      '[Title]',
      () => work.title,
    )
    const body = (
      request.emailBody?.trim() ||
      'Hello,\n\nI would like to request the score for [Title]\n\nRegards,'
    ).replaceAll('[Title]', () => work.title)
    const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    return { href: `mailto:${request.emailTo}?${query}`, label }
  }
  return null
}

function serializeWork(work: PayloadWork, index: number): WorkItem {
  const videos = (work.featuredVideos || []).flatMap<WorkItem['videos'][number]>(
    (video, videoIndex) => {
      const thumbnail = mediaImage(video.thumbnail)
      const file = typeof video.file === 'object' ? video.file : null
      const url = video.source === 'upload' ? file?.url : video.url
      if (!thumbnail || !url) return []
      return [
        {
          id: video.id || `${work.workId}-video-${videoIndex}`,
          source: video.source,
          thumbnail,
          title: `${work.title} video ${videoIndex + 1}`,
          url,
        },
      ]
    },
  )

  return {
    category: work.category,
    commissioner: work.commissioner,
    cover: mediaImage(work.coverImage),
    duration: work.duration,
    externalLink:
      work.externalLink?.url?.trim() && work.externalLink.buttonName?.trim()
        ? { label: work.externalLink.buttonName, url: work.externalLink.url }
        : null,
    id: work.id || `${work.workId}-${index}`,
    instrumentation: work.instrumentation,
    linkedRecording: work.linkedRecording,
    linkedRecordingProvider: work.linkedRecordingProvider,
    performers: work.performers,
    premiereDate: work.premiereDate,
    premiereVenue: work.premiereVenue,
    programNote: work.programNote?.trim()
      ? { title: work.programNoteTitle?.trim(), text: work.programNote }
      : null,
    publisher: work.publisher,
    requestScore: requestScoreLink(work),
    revisedYear: work.revisedYear,
    title: work.title,
    videos,
    workId: work.workId,
    year: work.year,
  }
}

export default async function WorksPage() {
  const payload = await getPayload({ config })
  const global = await payload.findGlobal({ depth: 1, slug: 'works' })
  const storedWorks = (global.works || [])
    .filter((work) => work.visible !== false)
    .sort((a, b) => {
      const aOrder = a.displayOrder
      const bOrder = b.displayOrder
      if (aOrder != null || bOrder != null)
        return (aOrder ?? Number.MAX_SAFE_INTEGER) - (bOrder ?? Number.MAX_SAFE_INTEGER)
      return b.year - a.year || a.title.localeCompare(b.title)
    })
    .map(serializeWork)
  return (
    <main className="flex min-h-dvh flex-col bg-white text-primary-accent" data-works-page>
      <SiteHeader currentPage="works" />
      <WorksExplorer works={storedWorks} />
      <SiteFooter />
    </main>
  )
}
