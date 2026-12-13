'use client'

import { useEffect, useRef } from 'react'

import { createVideoDuotone } from './video-duotone'

export function HeroVideo({
  src,
  videoRef: providedVideoRef,
}: {
  src: string
  videoRef?: { current: HTMLVideoElement | null }
}) {
  const internalVideoRef = useRef<HTMLVideoElement>(null)
  const videoRef = providedVideoRef || internalVideoRef
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const glow = glowRef.current
    const hero = canvas?.closest<HTMLElement>('[data-home-hero]')
    if (!video || !canvas || !glow || !hero) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hasVideoFrameCallback = typeof video.requestVideoFrameCallback === 'function'
    let renderer: ReturnType<typeof createVideoDuotone> = null
    let frame: number | null = null
    let hovering = false
    let unavailable = false

    function cancelFrame() {
      if (frame === null) return

      if (hasVideoFrameCallback) video.cancelVideoFrameCallback(frame)
      else window.cancelAnimationFrame(frame)
      frame = null
    }

    function stopHover() {
      hovering = false
      canvas.removeAttribute('data-active')
      glow.removeAttribute('data-active')
      cancelFrame()
    }

    function drawFrame() {
      frame = null
      if (!hovering || video.readyState < 2) return

      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      if (!width || !height || !video.videoWidth || !video.videoHeight) return

      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height

      try {
        renderer ??= createVideoDuotone(canvas, {
          contrast: 15,
          highlight: [245 / 255, 152 / 255, 46 / 255],
          shadow: [96 / 255, 36 / 255, 150 / 255],
        })
        if (!renderer) {
          unavailable = true
          stopHover()
          return
        }

        renderer.draw(video, video.videoWidth, video.videoHeight)
      } catch {
        unavailable = true
        stopHover()
        return
      }

      if (!canvas.hasAttribute('data-active')) canvas.setAttribute('data-active', '')
      if (!glow.hasAttribute('data-active')) glow.setAttribute('data-active', '')
      if (!video.paused) {
        frame = hasVideoFrameCallback
          ? video.requestVideoFrameCallback(drawFrame)
          : window.requestAnimationFrame(drawFrame)
      }
    }

    function refreshFrame() {
      cancelFrame()
      drawFrame()
    }

    function moveTint(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || reducedMotion.matches || unavailable) return

      const { left, top } = hero.getBoundingClientRect()
      canvas.style.setProperty('--hover-x', `${event.clientX - left}px`)
      canvas.style.setProperty('--hover-y', `${event.clientY - top}px`)
      glow.style.setProperty('--hover-x', `${event.clientX - left}px`)
      glow.style.setProperty('--hover-y', `${event.clientY - top}px`)

      if (!hovering) {
        hovering = true
        refreshFrame()
      }
    }

    function loseContext(event: Event) {
      event.preventDefault()
      stopHover()
      renderer = null
      unavailable = true
    }

    function restoreContext() {
      unavailable = false
    }

    const videoEvents = ['loadeddata', 'play', 'pause', 'seeked']
    const resize = new ResizeObserver(refreshFrame)
    resize.observe(hero)
    hero.addEventListener('pointermove', moveTint)
    hero.addEventListener('pointerleave', stopHover)
    reducedMotion.addEventListener('change', stopHover)
    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('webglcontextrestored', restoreContext)
    for (const event of videoEvents) video.addEventListener(event, refreshFrame)

    return () => {
      stopHover()
      resize.disconnect()
      hero.removeEventListener('pointermove', moveTint)
      hero.removeEventListener('pointerleave', stopHover)
      reducedMotion.removeEventListener('change', stopHover)
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('webglcontextrestored', restoreContext)
      for (const event of videoEvents) video.removeEventListener(event, refreshFrame)
      renderer?.dispose()
    }
  }, [src, videoRef])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 motion-reduce:hidden"
    >
      <video
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        loop
        muted
        playsInline
        ref={videoRef}
        src={src}
      />
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-250 ease-out data-[active]:opacity-100"
        data-hero-hover-glow
        ref={glowRef}
        style={{
          background:
            'radial-gradient(circle 13rem at var(--hover-x,-999px) var(--hover-y,-999px), rgb(96 36 150 / 20%) 18%, rgb(96 36 150 / 45%) 55%, transparent 100%)',
        }}
      />
      <canvas
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-250 ease-out [mask-image:radial-gradient(circle_13rem_at_var(--hover-x,-999px)_var(--hover-y,-999px),black_18%,transparent_100%)] data-[active]:opacity-100"
        ref={canvasRef}
      />
    </div>
  )
}
