'use client'

import Script from 'next/script'
import { useLayoutEffect, useRef, useState } from 'react'

import { AudioCardControls, type Playback, type TrackDetails } from './AudioCardControls'

type Props = TrackDetails & {
  autoplay: boolean
  src: string
}

type Widget = {
  bind: (event: string, handler: () => void) => void
  unbind: (event: string) => void
  isPaused: (callback: (paused: boolean) => void) => void
  play: () => void
  setVolume: (volume: number) => void
}

type WidgetFactory = ((iframe: HTMLIFrameElement) => Widget) & {
  Events: Record<'READY' | 'PLAY' | 'PAUSE' | 'FINISH' | 'ERROR', string>
}

export function HomeSoundCloud({ autoplay, src, ...track }: Props) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const widget = useRef<Widget>(null)
  const muted = useRef(true)
  const [apiLoaded, setApiLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const [playback, setPlayback] = useState<Playback>('stopped')

  useLayoutEffect(() => {
    const factory = (window as Window & { SC?: { Widget: WidgetFactory } }).SC?.Widget
    if (!apiLoaded || !iframe.current || !factory) return

    const player = factory(iframe.current)
    const { READY, PLAY, PAUSE, FINISH, ERROR } = factory.Events
    widget.current = player

    player.bind(READY, () => {
      muted.current = true
      player.setVolume(0)
      setReady(true)
      player.isPaused((paused) => {
        setPlayback(paused ? 'stopped' : muted.current ? 'muted' : 'playing')
      })
      if (autoplay) player.play()
    })
    player.bind(PLAY, () => {
      setReady(true)
      setPlayback(muted.current ? 'muted' : 'playing')
    })
    player.bind(PAUSE, () => setPlayback('stopped'))
    player.bind(FINISH, () => setPlayback('stopped'))
    player.bind(ERROR, () => {
      setReady(false)
      setPlayback('stopped')
    })

    return () => {
      for (const event of [READY, PLAY, PAUSE, FINISH, ERROR]) player.unbind(event)
      widget.current = null
    }
  }, [apiLoaded, autoplay])

  function toggleSound() {
    const player = widget.current
    if (!player) return

    muted.current = playback === 'playing'
    player.setVolume(muted.current ? 0 : 100)

    if (playback === 'stopped') player.play()
    else setPlayback(muted.current ? 'muted' : 'playing')
  }

  const playerUrl = new URL('https://w.soundcloud.com/player/')
  playerUrl.search = new URLSearchParams({
    url: src,
    auto_play: 'false',
    color: '#A466E1',
    show_artwork: 'false',
  }).toString()

  return (
    <>
      <Script
        id="soundcloud-widget-api"
        onReady={() => setApiLoaded(true)}
        src="https://w.soundcloud.com/player/api.js"
      />
      {apiLoaded && (
        <iframe
          allow="autoplay; encrypted-media"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[166px] w-full max-w-sm opacity-0"
          ref={iframe}
          src={playerUrl.href}
          tabIndex={-1}
          title="SoundCloud player"
        />
      )}
      <AudioCardControls {...track} disabled={!ready} onToggle={toggleSound} playback={playback} />
    </>
  )
}
