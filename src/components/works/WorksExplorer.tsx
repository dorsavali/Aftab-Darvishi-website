'use client'

import Image from 'next/image'
import { createPortal } from 'react-dom'
import type { CSSProperties } from 'react'
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { DuotoneImage } from '@/components/home/DuotoneImage'

export type WorkCategory = 'orchestra' | 'ensemble' | 'opera-dance-theatre' | 'film'

export type WorkImage = {
  alt: string
  height: number
  src: string
  width: number
}

export type WorkVideo = {
  id: string
  source: 'youtube' | 'vimeo' | 'upload'
  thumbnail: WorkImage
  title: string
  url: string
}

export type WorkItem = {
  category: WorkCategory
  commissioner?: string | null
  cover?: WorkImage | null
  duration?: string | null
  externalLink?: { label: string; url: string } | null
  id: string
  instrumentation?: string | null
  linkedRecording?: string | null
  linkedRecordingProvider?: 'soundcloud' | 'spotify' | null
  performers?: string | null
  premiereDate?: string | null
  premiereVenue?: string | null
  programNote?: { title?: string | null; text: string } | null
  publisher?: string | null
  requestScore?: { href: string; label: string } | null
  revisedYear?: number | null
  title: string
  videos: WorkVideo[]
  workId: string
  year: number
}

type WorkMedia = {
  embedUrl?: string
  kind: 'listen' | 'upload' | 'video'
  opener: HTMLButtonElement
  provider: 'SoundCloud' | 'Spotify' | 'Video' | 'Vimeo' | 'YouTube'
  sourceUrl: string
  title: string
}

const categoryOptions: Array<{ label: string; value: 'all' | WorkCategory }> = [
  { label: 'All', value: 'all' },
  { label: 'Orchestra', value: 'orchestra' },
  { label: 'Ensemble', value: 'ensemble' },
  { label: 'Opera/Dance/Theatre', value: 'opera-dance-theatre' },
  { label: 'Film', value: 'film' },
]

const categoryLabels: Record<WorkCategory, string> = {
  ensemble: 'Ensemble',
  film: 'Film',
  orchestra: 'Orchestra',
  'opera-dance-theatre': 'Opera/Dance/Theatre',
}

function displayDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function youtubeEmbedUrl(value: string) {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    let id = ''

    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || ''
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') id = url.searchParams.get('v') || ''
      if (!id) {
        const parts = url.pathname.split('/').filter(Boolean)
        if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1] || ''
      }
    }

    return /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
      : null
  } catch {
    return null
  }
}

function vimeoEmbedUrl(value: string) {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com' && !host.endsWith('.vimeo.com')) {
      return null
    }
    const parts = url.pathname.split('/').filter(Boolean)
    const id = [...parts].reverse().find((part) => /^\d+$/.test(part))
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null
  } catch {
    return null
  }
}

function recordingEmbedUrl(provider: WorkItem['linkedRecordingProvider'], value: string) {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()

    if (
      provider === 'soundcloud' &&
      (host === 'soundcloud.com' || host.endsWith('.soundcloud.com'))
    ) {
      const player = new URL('https://w.soundcloud.com/player/')
      player.searchParams.set('url', url.toString())
      player.searchParams.set('auto_play', 'true')
      player.searchParams.set('hide_related', 'true')
      player.searchParams.set('show_comments', 'false')
      player.searchParams.set('show_user', 'true')
      player.searchParams.set('show_reposts', 'false')
      player.searchParams.set('visual', 'false')
      return player.toString()
    }

    if (provider === 'spotify' && host === 'open.spotify.com') {
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts[0] === 'embed') parts.shift()
      if (parts.length < 2) return null
      return `https://open.spotify.com/embed/${parts.join('/')}?utm_source=generator`
    }

    return null
  } catch {
    return null
  }
}

function WorkMediaDialog({ media, onClose }: { media: WorkMedia; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const fallbackLinkRef = useRef<HTMLAnchorElement>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    closeRef.current?.focus()

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      media.opener.focus({ preventScroll: true })
    }
  }, [media])

  return createPortal(
    <dialog
      aria-label={`${media.title} ${media.kind === 'listen' ? 'audio' : 'video'}`}
      className="fixed inset-0 z-[100] m-0 grid size-full max-h-none max-w-none place-items-center overflow-y-auto bg-black/85 p-6 text-white backdrop:bg-transparent lg:p-14"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        if (event.shiftKey && event.target === closeRef.current) {
          event.preventDefault()
          fallbackLinkRef.current?.focus()
        } else if (!event.shiftKey && event.target === fallbackLinkRef.current) {
          event.preventDefault()
          closeRef.current?.focus()
        }
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      ref={dialogRef}
    >
      <button
        aria-label={`Close ${media.kind === 'listen' ? 'audio' : 'video'}`}
        className="fixed top-5 right-5 z-10 grid size-11 cursor-pointer place-items-center text-4xl leading-none text-white transition-colors duration-200 hover:text-secondary-accent lg:top-7 lg:right-8"
        onClick={onClose}
        ref={closeRef}
        type="button"
      >
        ×
      </button>

      <div
        className={
          media.kind === 'listen' ? 'w-full max-w-[720px]' : 'w-full lg:w-[86vw] lg:max-w-[1080px]'
        }
      >
        {media.kind === 'upload' ? (
          <video
            autoPlay
            className="aspect-video w-full bg-black shadow-2xl"
            controls
            src={media.sourceUrl}
          >
            <track kind="captions" />
          </video>
        ) : (
          <div
            className={
              media.kind === 'listen'
                ? 'w-full overflow-hidden bg-white shadow-2xl'
                : 'aspect-video w-full bg-black shadow-2xl'
            }
          >
            <iframe
              allow={
                media.kind === 'listen'
                  ? 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
                  : 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              }
              allowFullScreen
              className={
                media.kind === 'listen'
                  ? media.provider === 'SoundCloud'
                    ? 'h-[166px] w-full border-0'
                    : 'h-[352px] w-full border-0'
                  : 'size-full border-0'
              }
              loading="eager"
              referrerPolicy="strict-origin-when-cross-origin"
              src={media.embedUrl}
              title={media.title}
            />
          </div>
        )}
        <p className="type-caption mt-5 text-center text-white/85">
          This {media.kind === 'listen' ? 'recording' : 'video'} is loading from {media.provider}.
          In case of loading problems please{' '}
          <a
            className="underline underline-offset-2"
            href={media.sourceUrl}
            ref={fallbackLinkRef}
            rel="noreferrer"
            target="_blank"
          >
            click here
          </a>
          .
        </p>
      </div>
    </dialog>,
    document.body,
  )
}

function WorkPanel({
  idSuffix,
  onOpenRecording,
  onOpenVideo,
  work,
}: {
  idSuffix: 'desktop' | 'mobile'
  onOpenRecording: (work: WorkItem, opener: HTMLButtonElement) => void
  onOpenVideo: (video: WorkVideo, opener: HTMLButtonElement) => void
  work: WorkItem
}) {
  const metadata = [
    ['Duration', work.duration],
    ['Instrumentation', work.instrumentation],
    ['Commissioner', work.commissioner],
    ['Performers', work.performers],
    ['Premiere', work.premiereDate ? displayDate(work.premiereDate) : null],
    ['Premiere venue', work.premiereVenue],
    ['Publisher', work.publisher],
    ['Revised', work.revisedYear ? String(work.revisedYear) : null],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()))

  return (
    <article
      aria-labelledby={`work-panel-${idSuffix}-${work.id}`}
      className="work-panel-content min-w-0 text-primary-accent"
      key={work.id}
    >
      <div className="grid grid-cols-3 gap-x-4 lg:block">
        <h2
          className={`type-h1 row-start-1 max-w-[18ch] self-start ${work.cover ? 'col-span-2 col-start-2' : 'col-span-3 col-start-1'} lg:block`}
          id={`work-panel-${idSuffix}-${work.id}`}
        >
          {work.title} ({work.year})
        </h2>

        {(work.requestScore ||
          (work.linkedRecording && work.linkedRecordingProvider) ||
          work.externalLink) && (
          <div className="type-filter col-span-3 col-start-1 row-start-2 mt-4 flex flex-wrap items-center gap-x-7 gap-y-3 not-italic lg:mt-5">
            {work.requestScore && (
              <a className="underline underline-offset-4" href={work.requestScore.href}>
                {work.requestScore.label}
              </a>
            )}
            {work.linkedRecording && work.linkedRecordingProvider && (
              <button
                className="cursor-pointer underline underline-offset-4"
                onClick={(event) => onOpenRecording(work, event.currentTarget)}
                type="button"
              >
                Listen
              </button>
            )}
            {work.externalLink && (
              <a
                className="underline underline-offset-4"
                href={work.externalLink.url}
                rel="noreferrer"
                target="_blank"
              >
                {work.externalLink.label}
              </a>
            )}
          </div>
        )}

        {work.cover && (
          <div
            className="works-panel-cover relative col-start-1 row-start-1 w-full overflow-hidden bg-primary-accent/5 lg:mt-7"
            style={
              {
                '--desktop-cover-ratio': `${work.cover.width} / ${work.cover.height}`,
              } as CSSProperties
            }
          >
            <Image
              alt={work.cover.alt}
              className="object-cover object-center"
              fill
              sizes="(min-width: 1024px) 36vw, 33vw"
              src={work.cover.src}
              unoptimized
            />
          </div>
        )}
      </div>

      {work.programNote?.text.trim() && (
        <section className="type-caption mt-7 lg:mt-8 lg:pr-page-desktop">
          {work.programNote.title && <h3 className="mb-2 font-medium">{work.programNote.title}</h3>}
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{work.programNote.text}</p>
        </section>
      )}

      {metadata.length > 0 && (
        <dl className="type-caption mt-7 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-5 gap-y-2 lg:mt-8">
          {metadata.map(([label, value]) => (
            <div className="contents" key={label}>
              <dt className="font-medium">{label}:</dt>
              <dd className="whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {work.videos.length > 0 && (
        <div
          className="mt-6 grid grid-cols-2 gap-4 lg:mt-8 lg:grid-cols-[196px_196px] lg:gap-6"
          aria-label="Featured videos"
        >
          {work.videos.slice(0, 2).map((video) => (
            <button
              className="work-video-thumbnail relative aspect-video cursor-pointer overflow-hidden border border-primary-accent bg-white transition-[opacity,filter,transform] duration-200 ease-out active:scale-[0.98] motion-reduce:transition-none lg:h-[110px] lg:w-[196px]"
              key={video.id}
              onClick={(event) => onOpenVideo(video, event.currentTarget)}
              type="button"
            >
              <Image
                alt={video.title}
                className="object-cover object-center"
                fill
                sizes="(min-width: 1024px) 18vw, 42vw"
                src={video.thumbnail.src}
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </article>
  )
}

function WorkRow({
  active,
  dimmed,
  expanded,
  onHover,
  onSelect,
  previewActive,
  work,
}: {
  active: boolean
  dimmed: boolean
  expanded: boolean
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  previewActive: boolean
  work: WorkItem
}) {
  return (
    <li>
      <button
        aria-expanded={expanded}
        aria-controls={
          expanded ? `work-panel-mobile-${work.id} work-panel-desktop-${work.id}` : undefined
        }
        className={`work-row group relative grid min-h-20 w-full cursor-pointer grid-cols-[minmax(0,1.35fr)_minmax(5.5rem,0.8fr)] items-start gap-x-4 border-b border-transparent text-left transition-[color,opacity,transform,font-weight,padding] duration-200 ease-out motion-reduce:transition-none lg:h-[70px] lg:min-h-0 lg:grid-cols-8 lg:items-center lg:gap-x-6 lg:py-0 ${
          active ? 'work-row-active text-primary-accent' : 'text-primary-accent'
        } ${dimmed ? 'opacity-30 hover:opacity-70 focus-visible:opacity-70' : 'opacity-100'}`}
        onClick={() => onSelect(work.id)}
        onFocus={() => onHover(work.id)}
        onMouseEnter={() => onHover(work.id)}
        onMouseLeave={() => onHover(null)}
        type="button"
      >
        <span className="font-heading text-base leading-6 font-medium lg:col-span-3 lg:col-start-1 lg:text-xl lg:leading-[32.36px]">
          {work.title}
          <span className="mt-2 block font-heading text-xs leading-4 font-normal italic lg:hidden">
            {work.year}
          </span>
        </span>
        <span className="hidden text-center font-body text-lg leading-none font-normal tracking-[0.1px] not-italic lg:col-start-4 lg:block">
          {work.year}
        </span>
        <span
          className={`text-base leading-6 lg:col-start-6 lg:text-center lg:text-lg lg:leading-none lg:tracking-[0.1px] ${work.category === 'opera-dance-theatre' ? 'min-w-0 lg:min-w-auto' : ''}`}
        >
          {work.category === 'opera-dance-theatre'
            ? categoryLabels[work.category].split('/').map((part, index) => (
                <Fragment key={part}>
                  {index > 0 && (
                    <>
                      /<wbr className="lg:hidden" />
                    </>
                  )}
                  {part}
                </Fragment>
              ))
            : categoryLabels[work.category]}
        </span>
        <span className="hidden text-right font-body text-base leading-7 font-normal tracking-[0.1px] not-italic lg:col-start-8 lg:block lg:text-lg lg:leading-none">
          {work.duration}
        </span>
        <span className="absolute right-0 bottom-0 hidden size-20 lg:block" aria-hidden="true">
          {work.cover && (
            <span className="work-row-preview absolute inset-0 origin-bottom-right scale-75 overflow-hidden opacity-0 shadow-sm transition-[opacity,scale] duration-180 ease-out motion-reduce:transition-none">
              <DuotoneImage
                active={previewActive}
                alt=""
                aspectRatio="1"
                className="size-full"
                height={work.cover.height}
                sizes="80px"
                src={work.cover.src}
                width={work.cover.width}
              />
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

export function WorksExplorer({ works }: { works: WorkItem[] }) {
  const [category, setCategory] = useState<'all' | WorkCategory>('all')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeMedia, setActiveMedia] = useState<WorkMedia | null>(null)
  const filteredWorks = useMemo(
    () => works.filter((work) => category === 'all' || work.category === category),
    [category, works],
  )
  const activeWork = works.find((work) => work.id === activeId) || null

  useEffect(() => {
    if (detailOpen || !activeId) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => setActiveId(null), reducedMotion ? 0 : 650)
    return () => window.clearTimeout(timeout)
  }, [activeId, detailOpen])

  function selectCategory(nextCategory: 'all' | WorkCategory) {
    const selectedWork = works.find((work) => work.id === activeId)
    if (selectedWork && nextCategory !== 'all' && selectedWork.category !== nextCategory) {
      setDetailOpen(false)
    }
    setCategory(nextCategory)
  }

  function selectWork(id: string) {
    if (activeId === id && detailOpen) {
      setDetailOpen(false)
      return
    }

    setActiveId(id)
    setDetailOpen(true)
    if (window.matchMedia('(max-width: 63.999rem)').matches) {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      })
    }
  }

  function openRecording(work: WorkItem, opener: HTMLButtonElement) {
    if (!work.linkedRecording || !work.linkedRecordingProvider) return
    const embedUrl = recordingEmbedUrl(work.linkedRecordingProvider, work.linkedRecording)
    if (!embedUrl) return

    setActiveMedia({
      embedUrl,
      kind: 'listen',
      opener,
      provider: work.linkedRecordingProvider === 'soundcloud' ? 'SoundCloud' : 'Spotify',
      sourceUrl: work.linkedRecording,
      title: `${work.title} recording`,
    })
  }

  function openVideo(video: WorkVideo, opener: HTMLButtonElement) {
    if (video.source === 'upload') {
      setActiveMedia({
        kind: 'upload',
        opener,
        provider: 'Video',
        sourceUrl: video.url,
        title: video.title,
      })
      return
    }

    const embedUrl =
      video.source === 'youtube' ? youtubeEmbedUrl(video.url) : vimeoEmbedUrl(video.url)
    if (!embedUrl) return

    setActiveMedia({
      embedUrl,
      kind: 'video',
      opener,
      provider: video.source === 'youtube' ? 'YouTube' : 'Vimeo',
      sourceUrl: video.url,
      title: video.title,
    })
  }

  return (
    <section
      className={`min-h-dvh flex-1 overflow-x-clip px-page-mobile pb-16 lg:px-page-desktop lg:pt-[9.5rem] lg:pb-28 ${detailOpen ? 'pt-[88px]' : 'pt-28'}`}
    >
      <div
        aria-hidden={!detailOpen}
        aria-label={activeWork ? 'Selected work' : undefined}
        className="works-mobile-panel grid lg:hidden"
        data-open={detailOpen && Boolean(activeWork)}
        role={activeWork ? 'complementary' : undefined}
      >
        <div className="works-mobile-panel-inner">
          <div className="pt-8 pb-6">
            {activeWork && (
              <WorkPanel
                idSuffix="mobile"
                key={activeWork.id}
                onOpenRecording={openRecording}
                onOpenVideo={openVideo}
                work={activeWork}
              />
            )}
          </div>
        </div>
      </div>

      <nav aria-label="Filter works by category" className="overflow-x-auto pb-0.5 lg:pb-0">
        <ul className="flex w-fit min-w-max items-center gap-6 lg:gap-[41px]">
          {categoryOptions.map((option) => (
            <li className="flex lg:block" key={option.value}>
              <button
                aria-pressed={category === option.value}
                className="cursor-pointer font-body text-sm leading-[18px] font-medium tracking-normal text-primary-accent not-italic transition-colors duration-150 hover:text-light-accent aria-pressed:italic lg:leading-[22.65px]"
                onClick={() => selectCategory(option.value)}
                type="button"
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {filteredWorks.length > 0 ? (
        <div className="site-grid relative mt-[calc(3.5rem-2px)] lg:mt-12">
          <ul
            aria-label="Works"
            className={`works-filter-enter col-span-3 flex min-w-0 flex-col gap-[37px] transition-[width] duration-[520ms] [transition-timing-function:cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:col-span-8 lg:col-start-1 ${
              detailOpen && activeWork ? 'lg:w-[calc(87.5%_-_3px)]' : 'lg:w-full'
            }`}
            key={category}
          >
            {filteredWorks.map((work) => (
              <WorkRow
                active={activeId === work.id}
                dimmed={Boolean(activeWork && activeId !== work.id)}
                expanded={detailOpen && activeId === work.id}
                key={work.id}
                onHover={setHoveredId}
                onSelect={selectWork}
                previewActive={hoveredId === work.id}
                work={work}
              />
            ))}
          </ul>

          <div className="relative z-[5] hidden w-desktop-panel lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:-mr-page-desktop lg:-mt-[calc(3rem+22.65px+0.5rem)] lg:block lg:justify-self-end">
            <aside
              aria-hidden={!detailOpen}
              aria-label={activeWork ? 'Selected work' : undefined}
              className="works-desktop-panel sticky top-28 w-full bg-white"
              data-open={detailOpen && Boolean(activeWork)}
            >
              {activeWork && (
                <WorkPanel
                  idSuffix="desktop"
                  key={activeWork.id}
                  onOpenRecording={openRecording}
                  onOpenVideo={openVideo}
                  work={activeWork}
                />
              )}
            </aside>
            {activeWork && <div aria-hidden="true" className="h-24" />}
          </div>
        </div>
      ) : (
        <p className="type-body mt-[calc(3.5rem-2px)] text-primary-accent/65 lg:mt-12">
          {works.length ? 'No works in this category.' : 'No works have been published yet.'}
        </p>
      )}

      <span className="sr-only" aria-live="polite">
        {hoveredId ? `${works.find((work) => work.id === hoveredId)?.title || ''} preview` : ''}
      </span>

      {activeMedia && <WorkMediaDialog media={activeMedia} onClose={() => setActiveMedia(null)} />}
    </section>
  )
}
