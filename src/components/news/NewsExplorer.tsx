'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { DuotoneImage } from '@/components/home/DuotoneImage'
import { TabletCardColumns } from '@/components/layout/TabletCardColumns'
import type { ContactPhoto } from '@/components/contact/ContactCollage'
import styles from './news.module.css'

export type ConcertItem = {
  id: string
  date: string
  title: string
  performers?: string | null
  venue?: string | null
  ticket?: { label?: string | null; url?: string | null } | null
}
export type PressItem = {
  id: string
  date: string
  summary: string
  body: string
  image: ContactPhoto
  link?: { label: string; url: string } | null
}

function dateLabel(date: string, short = false) {
  const parsed = new Date(date)
  if (short)
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    })
      .format(parsed)
      .replaceAll('/', ' . ')
  const day = parsed.getUTCDate()
  const month = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(parsed)
  return `${day} ${month}, ${parsed.getUTCFullYear()}`
}

export function NewsExplorer({
  concerts,
  press,
  concertsHeading,
  pressHeading,
}: {
  concerts: ConcertItem[]
  press: PressItem[]
  concertsHeading: string
  pressHeading: string
}) {
  const years = useMemo(
    () =>
      [...new Set(concerts.map((item) => new Date(item.date).getUTCFullYear()))].sort(
        (a, b) => b - a,
      ),
    [concerts],
  )
  const [year, setYear] = useState<number | null>(null)
  const [allYears, setAllYears] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const selectedYear = year ?? years[0]
  const selected = press.find((item) => item.id === activeId)
  const concertList = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const detail = useRef<HTMLElement>(null)
  const transition = useRef<ViewTransition | null>(null)
  const visibleYears: Array<number | 'more'> =
    !allYears && years.length > 6 ? [...years.slice(0, 3), 'more', ...years.slice(-3)] : years

  useEffect(() => () => transition.current?.skipTransition(), [])

  useEffect(() => {
    function restoreDetail(state: { aftabNewsDetail?: unknown } | null) {
      const id = state?.aftabNewsDetail
      const nextId = typeof id === 'string' && press.some((item) => item.id === id) ? id : null
      setActiveId(nextId)
      if (!nextId) opener.current?.focus({ preventScroll: true })
    }
    const onPopState = (event: PopStateEvent) => restoreDetail(event.state)
    window.addEventListener('popstate', onPopState)
    const frame = window.history.state?.aftabNewsDetail
      ? requestAnimationFrame(() => restoreDetail(window.history.state))
      : null
    return () => {
      window.removeEventListener('popstate', onPopState)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [press])

  function selectNews(nextId: string | null, afterUpdate: () => void) {
    transition.current?.skipTransition()
    const animate =
      typeof document.startViewTransition === 'function' &&
      window.matchMedia('(min-width: 64rem) and (prefers-reduced-motion: no-preference)').matches
    if (!animate) {
      setActiveId(nextId)
      requestAnimationFrame(afterUpdate)
      return
    }

    // Animate snapshots rather than continuously resizing text and WebGL canvases.
    document.documentElement.setAttribute('data-news-transition', 'true')
    const current = document.startViewTransition(async () => {
      flushSync(() => setActiveId(nextId))
      await Promise.all(
        Array.from(detail.current?.querySelectorAll('img') || [], (image) =>
          image.decode().catch((): undefined => undefined),
        ),
      )
    })
    transition.current = current
    void current.ready.catch((): undefined => undefined)
    void current.updateCallbackDone.then(afterUpdate).catch((): undefined => undefined)
    void current.finished
      .catch((): undefined => undefined)
      .then(() => {
        if (transition.current !== current) return
        transition.current = null
        document.documentElement.removeAttribute('data-news-transition')
      })
  }

  function close() {
    if (window.history.state?.aftabNewsDetail) {
      window.history.back()
      return
    }
    selectNews(null, () => opener.current?.focus({ preventScroll: true }))
  }
  function open(item: PressItem, button: HTMLButtonElement) {
    if (activeId === item.id) {
      close()
      return
    }
    opener.current = button
    if (window.matchMedia('(max-width: 63.999rem)').matches) {
      const state = { ...window.history.state, aftabNewsDetail: item.id }
      if (window.history.state?.aftabNewsDetail) {
        window.history.replaceState(state, '', window.location.href)
      } else {
        window.history.pushState(state, '', window.location.href)
      }
    }
    selectNews(item.id, () => {
      detail.current?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 63.999rem)').matches) {
        const target =
          detail.current?.closest<HTMLElement>('[aria-label="Press and interviews"]') ||
          detail.current
        target?.scrollIntoView({
          block: 'start',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
      }
    })
  }
  function detailContent() {
    if (!selected) return null
    return (
      <article className={styles.detailContent} key={selected.id}>
        <div className={styles.detailImage}>
          <Image
            alt={selected.image.alt}
            src={selected.image.src}
            fill
            sizes="(min-width: 1024px) 35vw, 100vw"
            unoptimized
          />
        </div>
        {selected.body?.trim() && <p className={styles.fullText}>{selected.body}</p>}
        {selected.link?.label.trim() && selected.link.url.trim() && (
          <a
            className="type-overline mt-5 inline-block cursor-pointer text-current underline-offset-2 transition-colors duration-200 hover:text-light-accent focus-visible:text-light-accent motion-reduce:transition-none"
            href={selected.link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {selected.link.label}
          </a>
        )}
      </article>
    )
  }
  return (
    <section
      aria-label="News"
      className={styles.page}
      data-open={Boolean(selected)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selected) {
          event.preventDefault()
          close()
        }
      }}
    >
      <div className={styles.content}>
        {concerts.length > 0 && (
          <section
            aria-labelledby={concertsHeading?.trim() ? 'concerts-heading' : undefined}
            aria-label="Concerts"
            className={styles.concerts}
          >
            {concertsHeading?.trim() && (
              <h1 id="concerts-heading" className={styles.heading}>
                {concertsHeading}
              </h1>
            )}
            <nav aria-label="Concert years" className={styles.years}>
              {visibleYears.map((value) =>
                value === 'more' ? (
                  <button
                    type="button"
                    key="more"
                    aria-label="Show all concert years"
                    onClick={() => setAllYears(true)}
                  >
                    …
                  </button>
                ) : (
                  <button
                    type="button"
                    key={value}
                    aria-pressed={selectedYear === value}
                    onClick={() => {
                      setYear(value)
                      concertList.current?.scrollTo({ top: 0, left: 0 })
                    }}
                  >
                    {value}
                  </button>
                ),
              )}
            </nav>
            <div
              className={styles.concertViewport}
              ref={concertList}
              tabIndex={0}
              role="region"
              aria-label={`${selectedYear ?? ''} concerts`}
            >
              <div className={styles.concertRows} key={selectedYear}>
                {concerts
                  .filter((item) => new Date(item.date).getUTCFullYear() === selectedYear)
                  .map((item) => (
                    <article className={styles.concert} key={item.id} tabIndex={0}>
                      <div className={styles.concertIdentity}>
                        <time className={styles.concertDate} dateTime={item.date}>
                          {dateLabel(item.date)}
                        </time>
                        <h2 className={styles.concertTitle}>{item.title}</h2>
                      </div>
                      {(item.performers?.trim() || item.venue?.trim()) && (
                        <p className={styles.performers}>
                          {item.performers}
                          {item.performers?.trim() && item.venue?.trim() ? ', ' : ''}
                          {item.venue}
                        </p>
                      )}
                      {item.ticket?.url?.trim() && item.ticket.label?.trim() && (
                        <a
                          className={styles.ticket}
                          href={item.ticket.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.ticket.label}
                        </a>
                      )}
                    </article>
                  ))}
              </div>
            </div>
          </section>
        )}
        {press.length > 0 && (
          <section
            className={styles.press}
            aria-labelledby={pressHeading?.trim() ? 'press-heading' : undefined}
            aria-label="Press and interviews"
          >
            {pressHeading?.trim() && (
              <h2 id="press-heading" className={styles.heading}>
                {pressHeading}
              </h2>
            )}
            <section
              className={`${styles.mobileDetail} works-mobile-panel`}
              data-open={Boolean(selected)}
              aria-hidden={!selected}
              aria-label="News details"
              tabIndex={-1}
              ref={
                selected
                  ? (element) => {
                      if (window.matchMedia('(max-width: 63.999rem)').matches)
                        detail.current = element
                    }
                  : undefined
              }
            >
              <div className="works-mobile-panel-inner">
                <div className={styles.mobileDetailSpacing}>{detailContent()}</div>
              </div>
            </section>
            <TabletCardColumns className={styles.cards}>
              {press.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={styles.card}
                  aria-expanded={selected?.id === item.id}
                  onClick={(event) => open(item, event.currentTarget)}
                >
                  <DuotoneImage {...item.image} className="w-full" aspectRatio="1.8" />
                  <span className={styles.cardText}>
                    <time dateTime={item.date}>{dateLabel(item.date, true)}</time>
                    {item.summary?.trim() && <span>{item.summary}</span>}
                  </span>
                </button>
              ))}
            </TabletCardColumns>
          </section>
        )}
      </div>
      <aside
        className={styles.desktopDetail}
        hidden={!selected}
        aria-label="News details"
        tabIndex={-1}
        ref={
          selected
            ? (element) => {
                if (window.matchMedia('(min-width: 64rem)').matches) detail.current = element
              }
            : undefined
        }
      >
        {detailContent()}
      </aside>
    </section>
  )
}
