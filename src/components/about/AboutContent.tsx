'use client'

import Image from 'next/image'
import type { ReactNode } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TabletCardColumns } from '@/components/layout/TabletCardColumns'

export type AboutPortrait = {
  alt: string
  credit?: string | null
  downloadable?: boolean | null
  downloadSrc: string
  hasDisplayImage: boolean
  height: number
  id: string
  src: string
  width: number
}

export type AboutInterview = {
  alt: string
  height: number
  id: string
  link?: string | null
  newTab?: boolean | null
  src: string
  text?: string | null
  title?: string | null
  width: number
}

export type AboutDownload = {
  label: string
  url: string
}

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = window.requestAnimationFrame(() => setVisible(true))
      return () => window.cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={`${className} transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      }`}
      ref={ref}
    >
      {children}
    </div>
  )
}

function PortraitGallery({
  downloadLabel,
  portraits,
}: {
  downloadLabel: string
  portraits: AboutPortrait[]
}) {
  const [order, setOrder] = useState(() => portraits.map((item) => item.id))
  const [originalSources, setOriginalSources] = useState<Set<string>>(() => new Set())
  const [width, setWidth] = useState(0)
  const [hasSelected, setHasSelected] = useState(false)
  const galleryRef = useRef<HTMLDivElement>(null)
  const orderedPortraits = order
    .map((id) => portraits.find((item) => item.id === id))
    .filter((item): item is AboutPortrait => item !== undefined)
  const [portrait, ...thumbnails] = orderedPortraits
  const hasPortrait = Boolean(portrait)

  useLayoutEffect(() => {
    const gallery = galleryRef.current
    if (!gallery) return
    let previousWidth = 0
    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = entry.contentRect.width
      if (nextWidth === previousWidth) return
      previousWidth = nextWidth
      setWidth(nextWidth)
    })
    observer.observe(gallery)
    return () => observer.disconnect()
  }, [hasPortrait])

  if (!portrait) return null

  const columns = Math.max(1, thumbnails.length)
  const frameHeight = (width * portrait.height) / portrait.width
  const thumbnailSize = width / columns
  const motion = hasSelected ? 'duration-[220ms] ease-out motion-reduce:transition-none' : ''

  function selectPortrait(id: string) {
    setHasSelected(true)
    setOrder((current) => {
      const slot = current.indexOf(id)
      if (slot < 1) return current
      const next = [...current]
      ;[next[0], next[slot]] = [next[slot], next[0]]
      return next
    })
  }

  return (
    <div className="w-full min-w-0" data-about-portraits>
      <div className="relative isolate" ref={galleryRef}>
        <div
          className={`w-full ${hasSelected ? `transition-[height] ${motion}` : ''}`}
          data-portrait-frame
          style={{
            aspectRatio: width ? undefined : `${portrait.width} / ${portrait.height}`,
            height: width ? frameHeight : undefined,
          }}
        />
        {thumbnails.length > 0 && (
          <div
            className="relative z-20 grid"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {thumbnails.map((item, index) => (
              <button
                aria-label={`Show ${item.alt || `portrait ${index + 1}`}`}
                className="aspect-square cursor-pointer hover:bg-white/10 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                key={index}
                onClick={() => selectPortrait(item.id)}
                type="button"
              />
            ))}
          </div>
        )}
        {portraits.map((item) => {
          const selected = portrait === item
          const slot = thumbnails.findIndex((thumbnail) => thumbnail.id === item.id)
          const height = width * item.height / item.width
          // Give each image a fixed, natural aspect ratio. Scale uniformly and crop to the thumbnail.
          const scale = width && !selected ? thumbnailSize / Math.min(width, height) : 1
          const cropX = width && !selected ? Math.max(0, (width - thumbnailSize / scale) / 2) : 0
          const cropY = width && !selected ? Math.max(0, (height - thumbnailSize / scale) / 2) : 0
          const x = width && !selected ? slot * thumbnailSize - cropX * scale : 0
          const y = width && !selected ? frameHeight - cropY * scale : 0
          const unoptimized =
            item.hasDisplayImage ||
            !item.src.startsWith('/api/media/file/') ||
            originalSources.has(item.src)

          return (
            <div
              aria-hidden={!selected}
              className={`pointer-events-none absolute top-0 left-0 origin-top-left overflow-hidden ${hasSelected ? `transition-[transform,clip-path] ${motion}` : ''} ${selected ? 'z-10' : 'z-0'}`}
              data-portrait-photo={item.id}
              data-selected={selected}
              key={item.id}
              style={{
                aspectRatio: width ? undefined : selected ? `${item.width} / ${item.height}` : '1',
                top: !width && !selected ? 'auto' : 0,
                bottom: !width && !selected ? 0 : undefined,
                left: !width && !selected ? `${(slot / columns) * 100}%` : 0,
                width: width || (selected ? '100%' : `${100 / columns}%`),
                height: width ? height : undefined,
                transform: width ? `translate3d(${x}px, ${y}px, 0) scale(${scale})` : undefined,
                clipPath: width ? `inset(${cropY}px ${cropX}px)` : undefined,
              }}
            >
              <Image
                alt={selected ? item.alt : ''}
                className="object-cover object-center"
                fill
                loading="eager"
                onError={() => {
                  if (!unoptimized) {
                    setOriginalSources((current) => new Set(current).add(item.src))
                  }
                }}
                sizes="(min-width: 1024px) 25vw, 100vw"
                src={item.src}
                unoptimized={unoptimized}
              />
            </div>
          )
        })}
      </div>

      {portrait.credit?.trim() && (
        <p className="type-caption mt-3 min-h-[1lh] text-primary-accent">{portrait.credit}</p>
      )}
      {portrait.downloadable !== false && downloadLabel.trim() && (
        <a
          className="type-overline mt-8 block w-fit underline underline-offset-2 lg:mt-10"
          download
          href={portrait.downloadSrc}
        >
          {downloadLabel}
        </a>
      )}
    </div>
  )
}

function youtubeEmbedUrl(value: string | null | undefined) {
  if (!value?.trim()) return null

  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')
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

function InterviewCard({
  interview,
  onPlay,
}: {
  interview: AboutInterview
  onPlay: (interview: AboutInterview, embedUrl: string, opener: HTMLButtonElement) => void
}) {
  const [pointerOver, setPointerOver] = useState(false)
  const embedUrl = youtubeEmbedUrl(interview.link)
  const pointerEvents = {
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') setPointerOver(true)
    },
    onPointerLeave: () => setPointerOver(false),
    onPointerCancel: () => setPointerOver(false),
  }
  const content = (
    <>
      <div className="relative aspect-[1.96] overflow-hidden border border-primary-accent">
        <Image
          alt={interview.alt}
          className="object-cover lg:group-data-[preview=true]:[filter:url(#about-duotone)] lg:group-focus-visible:[filter:url(#about-duotone)]"
          fill
          sizes="(min-width: 1024px) 25vw, 100vw"
          src={interview.src}
          unoptimized
        />
      </div>
      {(interview.title?.trim() || interview.text?.trim()) && (
        <div className="bg-primary-accent text-white transition-[clip-path,opacity] duration-180 ease-out motion-reduce:transition-none lg:[clip-path:inset(0_0_100%_0)] lg:opacity-0 lg:group-data-[preview=true]:[clip-path:inset(0)] lg:group-data-[preview=true]:opacity-100 lg:group-focus-visible:[clip-path:inset(0)] lg:group-focus-visible:opacity-100">
          <div className="min-h-0 overflow-hidden">
            <div className="px-6 py-5 lg:px-4 lg:py-4">
              {interview.title?.trim() && <h3 className="type-h2">{interview.title}</h3>}
              {interview.text?.trim() && (
                <p className={`${interview.title?.trim() ? 'mt-2' : ''} type-caption`}>
                  {interview.text}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )

  if (embedUrl) {
    return (
      <button
        {...pointerEvents}
        aria-label={interview.title?.trim() || interview.alt}
        className="group block w-full cursor-pointer text-left text-primary-accent"
        data-preview={pointerOver}
        onClick={(event) => onPlay(interview, embedUrl, event.currentTarget)}
        type="button"
      >
        {content}
      </button>
    )
  }

  return (
    <article
      {...pointerEvents}
      className="group text-primary-accent"
      data-preview={pointerOver}
      tabIndex={0}
    >
      {content}
    </article>
  )
}

export function AboutContent({
  biographyEnglish,
  biographyPersian,
  biographyDownload,
  englishLabel,
  interviews,
  interviewsHeading,
  persianLabel,
  portraits,
  portraitsDownloadLabel,
}: {
  biographyEnglish?: ReactNode
  biographyPersian?: ReactNode
  biographyDownload?: AboutDownload | null
  englishLabel: string
  interviews: AboutInterview[]
  interviewsHeading?: string | null
  persianLabel: string
  portraits: AboutPortrait[]
  portraitsDownloadLabel: string
}) {
  const [language, setLanguage] = useState<'en' | 'fa'>(biographyEnglish ? 'en' : 'fa')
  const [activeVideo, setActiveVideo] = useState<{
    embedUrl: string
    opener: HTMLButtonElement
    sourceUrl: string
    title: string
  } | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const fallbackLinkRef = useRef<HTMLAnchorElement>(null)
  const hasBiography = Boolean(biographyEnglish || biographyPersian)
  const hasSidebar = Boolean(portraits.length || biographyDownload)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!activeVideo || !dialog) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    closeRef.current?.focus()

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      activeVideo.opener.focus({ preventScroll: true })
    }
  }, [activeVideo])

  if (!hasBiography && !hasSidebar && !interviews.length) return null

  return (
    <div
      className="relative z-10 min-h-[calc(100dvh-6rem)] bg-white text-primary-accent"
      data-about-content
    >
      {(hasBiography || hasSidebar) && (
        <Reveal className="px-page-mobile pt-6 pb-20 lg:px-page-desktop lg:pt-8 lg:pb-28">
          <div className="site-grid items-start">
            {biographyEnglish && biographyPersian && (
                <div
                  className="col-span-3 flex items-center gap-2 lg:col-span-12"
                  role="group"
                  aria-label="Biography language"
                >
                  <button
                    aria-pressed={language === 'en'}
                    className="about-language-button type-caption grid size-8 cursor-pointer place-items-center border border-transparent text-primary-accent transition-colors duration-150 aria-pressed:border-primary-accent motion-reduce:transition-none lg:size-10"
                    onClick={() => setLanguage('en')}
                    type="button"
                  >
                    {englishLabel}
                  </button>
                  <button
                    aria-pressed={language === 'fa'}
                    className="about-language-button type-caption grid size-8 cursor-pointer place-items-center border border-transparent text-primary-accent transition-colors duration-150 aria-pressed:border-primary-accent motion-reduce:transition-none lg:size-10"
                    onClick={() => setLanguage('fa')}
                    type="button"
                  >
                    {persianLabel}
                  </button>
                </div>
            )}
            {hasBiography && (
              <section className="col-span-3 min-w-0 lg:col-span-8" aria-label="Biography">
                <div
                  className="about-richtext about-biography-enter type-caption text-primary-accent"
                  dir={language === 'fa' ? 'rtl' : 'ltr'}
                  key={language}
                  lang={language === 'fa' ? 'fa' : 'en'}
                >
                  {language === 'fa' ? biographyPersian : biographyEnglish}
                </div>
              </section>
            )}

            {hasSidebar && (
              <aside
                className="col-span-3 mt-12 min-w-0 lg:col-span-3 lg:col-start-10 lg:mt-0"
                aria-label="Portraits and downloads"
              >
                <PortraitGallery downloadLabel={portraitsDownloadLabel} portraits={portraits} />
                {biographyDownload && (
                  <div className="mt-5 flex flex-col items-start gap-3">
                    <a
                      className="type-overline underline underline-offset-2"
                      download
                      href={biographyDownload.url}
                    >
                      {biographyDownload.label}
                    </a>
                  </div>
                )}
              </aside>
            )}
          </div>
        </Reveal>
      )}

      {interviews.length > 0 && (
        <Reveal className="px-page-mobile pb-20 lg:px-page-desktop lg:pb-28">
          <section aria-labelledby="about-interviews-heading">
            {interviewsHeading?.trim() && (
              <h2 className="type-subheading mb-3.5 lg:mb-7" id="about-interviews-heading">
                {interviewsHeading}
              </h2>
            )}
            <TabletCardColumns className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
              {interviews.map((interview) => (
                <InterviewCard
                  interview={interview}
                  key={interview.id}
                  onPlay={(selected, embedUrl, opener) =>
                    setActiveVideo({
                      embedUrl,
                      opener,
                      sourceUrl: selected.link || '',
                      title: selected.title?.trim() || selected.alt,
                    })
                  }
                />
              ))}
            </TabletCardColumns>
          </section>
        </Reveal>
      )}

      {activeVideo &&
        createPortal(
          <dialog
            aria-label={`${activeVideo.title} video`}
            className="fixed inset-0 z-[100] m-0 grid size-full max-h-none max-w-none place-items-center overflow-y-auto bg-black/85 p-6 text-white backdrop:bg-transparent lg:p-14"
            onCancel={(event) => {
              event.preventDefault()
              setActiveVideo(null)
            }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveVideo(null)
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
            ref={dialogRef}
          >
            <button
              aria-label="Close video"
              className="fixed top-5 right-5 z-10 grid size-11 cursor-pointer place-items-center text-4xl leading-none text-white transition-colors duration-200 hover:text-secondary-accent lg:top-7 lg:right-8"
              onClick={() => setActiveVideo(null)}
              ref={closeRef}
              type="button"
            >
              ×
            </button>

            <div className="w-full lg:w-[86vw] lg:max-w-[1080px]">
              <div className="aspect-video w-full bg-black shadow-2xl">
                <iframe
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="size-full border-0"
                  referrerPolicy="strict-origin-when-cross-origin"
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                />
              </div>
              <p className="type-caption mt-5 text-center text-white/85">
                This video is loading from Youtube. In case of loading problems please{' '}
                <a
                  className="underline underline-offset-2"
                  href={activeVideo.sourceUrl}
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
        )}
    </div>
  )
}
