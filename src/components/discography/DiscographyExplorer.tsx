'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { DuotoneImage } from '@/components/home/DuotoneImage'
import styles from './discography.module.css'

export type AlbumItem = {
  id: string
  title: string
  year: number
  artists: string
  category: 'solo' | 'collaborative'
  cover: { src: string; alt: string; width: number; height: number } | null
  featured?: string | null
  publisher?: string | null
  purchaseUrl?: string | null
  spotifyUrl?: string | null
  appleMusicUrl?: string | null
}

type Category = 'all' | AlbumItem['category']
const categories: { label: string; value: Category }[] = [
  { label: 'All', value: 'all' },
  { label: 'Featured', value: 'solo' },
  { label: 'Contribution', value: 'collaborative' },
]

export function DiscographyExplorer({ albums }: { albums: AlbumItem[] }) {
  const [category, setCategory] = useState<Category>('all')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [activeId, setActiveId] = useState<string | null>(null)
  const transition = useRef<ViewTransition | null>(null)
  const selected = albums.find((album) => album.id === activeId)
  const visible = albums.filter((album) => category === 'all' || album.category === category)
  const links = [
    { label: 'Purchase', url: selected?.purchaseUrl?.trim() },
    { label: 'Listen on Spotify', url: selected?.spotifyUrl?.trim() },
    { label: 'Listen on Apple Music', url: selected?.appleMusicUrl?.trim() },
  ].filter((link) => link.url)

  useEffect(() => () => transition.current?.skipTransition(), [])

  function animate(update: () => void, closing = false) {
    transition.current?.skipTransition()
    if (
      typeof document.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      update()
      return
    }
    document.documentElement.setAttribute('data-discography-transition', closing ? 'close' : 'open')
    const current = document.startViewTransition(() => flushSync(update))
    transition.current = current
    void current.ready.catch((): undefined => undefined)
    void current.finished
      .catch((): undefined => undefined)
      .then(() => {
        if (transition.current !== current) return
        transition.current = null
        document.documentElement.removeAttribute('data-discography-transition')
      })
  }

  function selectAlbum(album: AlbumItem) {
    const closing = activeId === album.id
    animate(() => setActiveId(closing ? null : album.id), closing)
    if (!closing && window.matchMedia('(max-width: 63.999rem)').matches) {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      })
    }
  }

  return (
    <section
      className={styles.page}
      aria-label="Discography"
      data-open={Boolean(selected)}
      data-view={view}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selected) {
          event.preventDefault()
          animate(() => setActiveId(null), true)
        }
      }}
    >
      <div className={styles.collection}>
        <div className={styles.toolbar}>
          <nav aria-label="Album categories" className={styles.categories}>
            {categories.map((option) => (
              <button
                type="button"
                key={option.value}
                aria-pressed={category === option.value}
                onClick={() =>
                  animate(() => {
                    setCategory(option.value)
                    if (selected && option.value !== 'all' && selected.category !== option.value)
                      setActiveId(null)
                  })
                }
              >
                {option.label}
              </button>
            ))}
          </nav>
          <nav aria-label="Album view" className={styles.views}>
            {(['grid', 'list'] as const).map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={view === option}
                onClick={() => animate(() => setView(option))}
              >
                {option === 'grid' ? 'Grid view' : 'List view'}
              </button>
            ))}
          </nav>
        </div>
        <div className={styles.albums} data-album-list data-selected={Boolean(selected)}>
          {visible.map((album) => (
            <button
              type="button"
              key={album.id}
              className={view === 'grid' ? styles.tile : styles.row}
              data-active={album.id === activeId}
              aria-expanded={album.id === activeId}
              aria-controls="album-details"
              aria-label={
                view === 'grid' ? `${album.title} (${album.year}), ${album.artists}` : undefined
              }
              onClick={() => selectAlbum(album)}
            >
              {view === 'list' ? (
                <>
                  <span className={styles.identity}>
                    <span className={styles.title}>{album.title}</span>
                    <span className={styles.year}>{album.year}</span>
                  </span>
                  <span className={styles.artists}>{album.artists}</span>
                  {album.cover && (
                    <span className={styles.preview} aria-hidden="true">
                      <DuotoneImage
                        {...album.cover}
                        alt=""
                        className="w-full"
                        aspectRatio="1"
                        sizes="80px"
                      />
                    </span>
                  )}
                </>
              ) : album.cover ? (
                <DuotoneImage
                  {...album.cover}
                  className="w-full"
                  aspectRatio="1"
                  sizes="(min-width: 1024px) 16vw, 33vw"
                />
              ) : (
                <span className={styles.missingCover}>{album.title}</span>
              )}
            </button>
          ))}
          {visible.length === 0 && <p className={styles.empty}>No albums available.</p>}
        </div>
      </div>
      {selected && (
        <div className={styles.detailTrack}>
          <aside
            className={styles.detail}
            id="album-details"
            aria-label={`${selected.title} details`}
          >
            <article className={styles.detailContent} key={selected.id}>
              <h2 className={styles.detailTitle}>
                {selected.title} ({selected.year})
              </h2>
              {links.length > 0 && (
                <nav aria-label="Album links" className={styles.links}>
                  {links.map((link) => (
                    <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ))}
                </nav>
              )}
              {selected.cover && (
                <div className={styles.cover}>
                  <DuotoneImage
                    {...selected.cover}
                    className="w-full"
                    aspectRatio="1"
                    sizes="(min-width: 1024px) 36vw, 33vw"
                  />
                </div>
              )}
              {(selected.featured?.trim() || selected.publisher?.trim()) && (
                <dl className={styles.metadata}>
                  {selected.featured?.trim() && (
                    <>
                      <dt>Featured:</dt>
                      <dd>{selected.featured}</dd>
                    </>
                  )}
                  {selected.publisher?.trim() && (
                    <>
                      <dt>Publisher:</dt>
                      <dd>{selected.publisher}</dd>
                    </>
                  )}
                </dl>
              )}
            </article>
          </aside>
        </div>
      )}
    </section>
  )
}
