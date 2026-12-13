'use client'

import { useEffect, useRef, useState } from 'react'

import { AudioCardControls, type Playback, type TrackDetails } from './AudioCardControls'

type Props = TrackDetails & {
  autoplay: boolean
  src: string
}

export function HomeAudio({ autoplay, src, ...track }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playback, setPlayback] = useState<Playback>('stopped')

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = true
    if (autoplay) void audioRef.current?.play().catch((): void => {})
  }, [autoplay, src])

  function syncPlayback() {
    const audio = audioRef.current
    if (!audio) return

    setPlayback(audio.paused || audio.ended ? 'stopped' : audio.muted ? 'muted' : 'playing')
  }

  function toggleSound() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused || audio.ended) {
      audio.muted = false
      void audio.play().catch((): void => {})
    } else {
      audio.muted = !audio.muted
    }
  }

  return (
    <>
      <audio
        aria-hidden="true"
        muted
        onEnded={syncPlayback}
        onPause={syncPlayback}
        onPlay={syncPlayback}
        onVolumeChange={syncPlayback}
        preload="none"
        ref={audioRef}
        src={src}
      />
      <AudioCardControls {...track} onToggle={toggleSound} playback={playback} />
    </>
  )
}
