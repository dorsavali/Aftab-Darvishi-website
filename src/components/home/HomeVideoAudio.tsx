'use client'

import { useEffect, useRef, useState } from 'react'

import { AudioCardControls, type Playback, type TrackDetails } from './AudioCardControls'
import { HeroVideo } from './HeroVideo'

export function HomeVideoAudio({
  src,
  showControls,
  ...track
}: TrackDetails & { src: string; showControls: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playback, setPlayback] = useState<Playback>('muted')

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    function syncPlayback() {
      if (!video) return
      setPlayback(video.muted ? 'muted' : video.paused || video.ended ? 'stopped' : 'playing')
    }

    const events = ['play', 'pause', 'ended', 'volumechange']
    for (const event of events) video.addEventListener(event, syncPlayback)
    return () => {
      for (const event of events) video.removeEventListener(event, syncPlayback)
    }
  }, [])

  function toggleSound() {
    const video = videoRef.current
    if (!video) return

    if (video.paused || video.ended) {
      video.muted = false
      void video.play().catch(() => {
        video.muted = true
      })
    } else {
      video.muted = !video.muted
    }
  }

  return (
    <>
      <HeroVideo src={src} videoRef={videoRef} />
      {showControls && (
        <div className="absolute inset-x-0 bottom-[13%] px-page-mobile lg:bottom-[17%] lg:px-page-desktop">
          <AudioCardControls {...track} onToggle={toggleSound} playback={playback} source="video" />
        </div>
      )}
    </>
  )
}
