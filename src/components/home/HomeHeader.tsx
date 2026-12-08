'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { SiteMenu } from '@/components/layout/SiteMenu'

export function HomeHeader({ startsOverVideo }: { startsOverVideo: boolean }) {
  const header = useRef<HTMLElement>(null)
  const [overVideo, setOverVideo] = useState(startsOverVideo)

  useEffect(() => {
    const cards = document.querySelector<HTMLElement>('[data-home-cards-panel]')
    if (!cards) return

    let frame = 0
    const update = () => {
      frame = 0
      const headerBottom = header.current?.getBoundingClientRect().bottom || 0
      setOverVideo(cards.getBoundingClientRect().top > headerBottom)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-page-mobile pt-6 pb-6 transition-colors duration-300 motion-reduce:transition-none lg:px-page-desktop lg:pt-8 lg:pb-8 ${
        overVideo ? 'bg-transparent' : 'bg-white'
      }`}
      ref={header}
    >
      <h1
        className={`type-site-title uppercase transition-colors duration-300 motion-reduce:transition-none ${
          overVideo
            ? 'text-neutral-400/65 mix-blend-luminosity motion-reduce:text-white motion-reduce:mix-blend-normal'
            : 'text-primary-accent'
        }`}
      >
        <Link className="cursor-pointer" href="/">
          Aftab Darvishi
        </Link>
      </h1>
      <SiteMenu currentPage="home" overVideo={overVideo} />
    </header>
  )
}
