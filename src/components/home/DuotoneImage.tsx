'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef } from 'react'

import { createVideoDuotone } from './video-duotone'

type DuotoneImageProps = {
  alt: string
  height: number
  src: string
  width: number
}

export function DuotoneImage({ alt, height, src, width }: DuotoneImageProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<ReturnType<typeof createVideoDuotone>>(null)

  const draw = useCallback(() => {
    const image = imageRef.current
    const canvas = canvasRef.current
    if (!image?.complete || !image.naturalWidth || !canvas) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const canvasWidth = Math.round(canvas.clientWidth * ratio)
    const canvasHeight = Math.round(canvas.clientHeight * ratio)
    if (!canvasWidth || !canvasHeight) return

    if (canvas.width !== canvasWidth) canvas.width = canvasWidth
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight

    rendererRef.current ??= createVideoDuotone(canvas, {
      contrast: 15,
      highlight: [245 / 255, 152 / 255, 46 / 255],
      shadow: [96 / 255, 36 / 255, 150 / 255],
    })
    rendererRef.current?.draw(image, image.naturalWidth, image.naturalHeight)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = new ResizeObserver(draw)
    resize.observe(canvas)
    draw()

    return () => {
      resize.disconnect()
      rendererRef.current?.dispose()
      rendererRef.current = null
    }
  }, [draw, src])

  return (
    <div
      className="relative max-h-[240px] w-full overflow-hidden bg-primary-accent"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        alt={alt}
        className="object-cover object-center"
        fill
        onLoad={draw}
        ref={imageRef}
        sizes="(min-width: 1024px) 25vw, 100vw"
        src={src}
        unoptimized
      />
      <canvas
        aria-hidden="true"
        className="home-card-duotone pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none"
        ref={canvasRef}
      />
    </div>
  )
}
