'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { DuotoneImage } from '@/components/home/DuotoneImage'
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
    selectNews(null, () => opener.current?.focus({ preventScroll: true }))
  }
  function open(item: PressItem, button: HTMLButtonElement) {
    if (activeId === item.id) {
      close()
      return
    }
    opener.current = button
    selectNews(item.id, () => {
      detail.current?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 63.999rem)').matches)
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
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
        <p className={styles.fullText}>{selected.body}</p>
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
        <section aria-labelledby="concerts-heading" className={styles.concerts}>
          <h1 id="concerts-heading" className={styles.heading}>
            {concertsHeading}
          </h1>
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
                    <time className={styles.concertDate} dateTime={item.date}>
                      {dateLabel(item.date)}
                    </time>
                    <h2 className={styles.concertTitle}>{item.title}</h2>
                    <p className={styles.performers}>
                      {item.performers}
                      {item.performers && item.venue ? ', ' : ''}
                      {item.venue}
                    </p>
                    {item.ticket?.url && item.ticket.label && (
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
        <section
          className={styles.mobileDetail}
          hidden={!selected}
          aria-label="News details"
          tabIndex={-1}
          ref={
            selected
              ? (element) => {
                  if (window.matchMedia('(max-width: 63.999rem)').matches) detail.current = element
                }
              : undefined
          }
        >
          {detailContent()}
        </section>
        <section className={styles.press} aria-labelledby="press-heading">
          <h2 id="press-heading" className={styles.heading}>
            {pressHeading}
          </h2>
          <div className={styles.cards}>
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
                  <span>{item.summary}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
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
