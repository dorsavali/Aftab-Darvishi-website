'use client'

import Image from 'next/image'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { createVideoDuotone } from '@/components/home/video-duotone'

export type AboutHeroImage = {
  alt: string
  height: number
  id: string
  label?: string | null
  src: string
  width: number
}

const desktopLayouts = [
  { height: 58, left: 0, top: 28, width: 43 },
  { height: 55, left: 14, top: 7, width: 47 },
  { height: 51, left: 48, top: 10, width: 50 },
  { height: 56, left: 7, top: 22, width: 55 },
  { height: 55, left: 33, top: 20, width: 42 },
  { height: 49, left: 56, top: 31, width: 38 },
  { height: 53, left: 25, top: 39, width: 46 },
  { height: 56, left: 41, top: 27, width: 35 },
  { height: 44, left: 18, top: 17, width: 35 },
  { height: 48, left: 47, top: 39, width: 45 },
]

const mobileLayouts = [
  { height: 48, left: 0, top: 17, width: 88 },
  { height: 45, left: 18, top: 0, width: 82 },
  { height: 55, left: 0, top: 31, width: 84 },
  { height: 60, left: 22, top: 18, width: 72 },
  { height: 51, left: 10, top: 43, width: 88 },
  { height: 47, left: 31, top: 8, width: 67 },
  { height: 52, left: 2, top: 7, width: 72 },
  { height: 48, left: 26, top: 49, width: 66 },
  { height: 45, left: 12, top: 27, width: 76 },
  { height: 50, left: 28, top: 34, width: 70 },
]

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max)
}

function translate(x: number, y: number) {
  return `translate3d(${x}px, ${y}px, 0)`
}

function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount
}

function randomizeLayouts(layouts: typeof desktopLayouts, count: number) {
  const shuffled = layouts.slice(0, count).map((layout) => ({ ...layout }))

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]]
  }

  return shuffled.map((layout) => ({
    ...layout,
    left: clamp(layout.left + (Math.random() - 0.5) * 8, 0, 62),
    top: clamp(layout.top + (Math.random() - 0.5) * 8, 0, 56),
  }))
}

function CollageImage({ active, image }: { active: boolean; image: AboutHeroImage }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rasterRef = useRef<HTMLCanvasElement | null>(null)
  const rendererRef = useRef<ReturnType<typeof createVideoDuotone>>(null)
  const lastDrawRef = useRef<{ src: string; width: number; height: number } | null>(null)
  const [rasterReady, setRasterReady] = useState(false)

  const drawDuotone = useCallback(() => {
    const source = imageRef.current
    const canvas = canvasRef.current
    if (!canvas || !source?.complete || !source.naturalWidth) return

    const density = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.round(canvas.clientWidth * density)
    const height = Math.round(canvas.clientHeight * density)
    if (!width || !height) return
    const lastDraw = lastDrawRef.current
    if (lastDraw?.src === source.currentSrc && lastDraw.width === width && lastDraw.height === height) return

    const renderer = rendererRef.current ??= createVideoDuotone(canvas, {
      contrast: 15,
      highlight: [245 / 255, 152 / 255, 46 / 255],
      shadow: [96 / 255, 36 / 255, 150 / 255],
    })
    if (!renderer) return

    // Keep the entire source image when preparing its display-sized texture.
    const raster = rasterRef.current ??= document.createElement('canvas')
    if (raster.width !== width) raster.width = width
    if (raster.height !== height) raster.height = height
    const context = raster.getContext('2d')
    if (!context) return
    const scale = Math.min(width / source.naturalWidth, height / source.naturalHeight)
    const drawWidth = source.naturalWidth * scale
    const drawHeight = source.naturalHeight * scale
    context.clearRect(0, 0, width, height)
    context.drawImage(
      source,
      0,
      0,
      source.naturalWidth,
      source.naturalHeight,
      (width - drawWidth) / 2,
      (height - drawHeight) / 2,
      drawWidth,
      drawHeight,
    )
    canvas.width = width
    canvas.height = height
    renderer.draw(raster, width, height)
    lastDrawRef.current = { src: source.currentSrc, width, height }
    setRasterReady(true)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(drawDuotone)
    observer.observe(canvas)
    const handleContextLoss = (event: Event) => {
      event.preventDefault()
      lastDrawRef.current = null
      setRasterReady(false)
    }
    const handleContextRestore = () => {
      rendererRef.current = null
      drawDuotone()
    }
    canvas.addEventListener('webglcontextlost', handleContextLoss)
    canvas.addEventListener('webglcontextrestored', handleContextRestore)
    return () => {
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', handleContextLoss)
      canvas.removeEventListener('webglcontextrestored', handleContextRestore)
      rendererRef.current?.dispose()
      rendererRef.current = null
      rasterRef.current = null
      lastDrawRef.current = null
    }
  }, [drawDuotone])

  return (
    <>
      <Image
        alt={image.alt}
        className="object-contain object-center"
        draggable={false}
        fill
        loading="eager"
        onLoad={drawDuotone}
        ref={imageRef}
        sizes="(min-width: 1024px) 55vw, 90vw"
        src={image.src}
        style={{ filter: active || rasterReady ? undefined : 'url(#about-duotone)' }}
        unoptimized
      />
      <canvas
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 size-full ${active || !rasterReady ? 'invisible' : 'visible'}`}
        ref={canvasRef}
      />
    </>
  )
}

export function AboutHero({
  children,
  cycleSeconds,
  images,
}: {
  children: ReactNode
  cycleSeconds: number
  images: AboutHeroImage[]
}) {
  const rootRef = useRef<HTMLElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<Array<HTMLButtonElement | null>>([])
  const imageSizesRef = useRef(new Map<string, { width: number; height: number }>())
  const dragOffsetsRef = useRef<Array<{ x: number; y: number }>>([])
  const scheduleFrameRef = useRef<(() => void) | null>(null)
  const focusedIndexRef = useRef<number | null>(null)
  const hoveredIndexRef = useRef<number | null>(null)
  const dragRef = useRef<{
    index: number
    grabX: number
    grabY: number
    pointerId: number
    x: number
    y: number
    ended: boolean
  } | null>(null)
  const randomizedLayoutsRef = useRef<{
    count: number
    desktop: typeof desktopLayouts
    mobile: typeof mobileLayouts
  } | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [cycleRevision, setCycleRevision] = useState(0)
  const [ready, setReady] = useState(false)
  const [mobileMode, setMobileMode] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  function startDrag(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType !== 'mouse' || event.button !== 0 ||
      dragRef.current || frameRef.current?.dataset.collapsed === 'true'
    ) return

    event.preventDefault()
    setActiveIndex(index)
    const bounds = event.currentTarget.getBoundingClientRect()
    dragRef.current = {
      index,
      grabX: event.clientX - bounds.left,
      grabY: event.clientY - bounds.top,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      ended: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    scheduleFrameRef.current?.()
  }

  function moveDrag(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.ended || drag.index !== index || drag.pointerId !== event.pointerId) return
    drag.x = event.clientX
    drag.y = event.clientY
    scheduleFrameRef.current?.()
  }

  function stopDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.ended || drag.pointerId !== event.pointerId) return
    if (event.type === 'pointerup') {
      drag.x = event.clientX
      drag.y = event.clientY
    }
    drag.ended = true
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    scheduleFrameRef.current?.()
  }

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 1023px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const updateInput = () => {
      setMobileMode(mobileQuery.matches)
      setReduceMotion(motionQuery.matches)
      setActiveIndex(mobileQuery.matches ? 0 : null)
    }

    updateInput()
    mobileQuery.addEventListener('change', updateInput)
    motionQuery.addEventListener('change', updateInput)

    return () => {
      mobileQuery.removeEventListener('change', updateInput)
      motionQuery.removeEventListener('change', updateInput)
    }
  }, [])

  useEffect(() => {
    if (!mobileMode || reduceMotion || images.length < 2) return

    const timer = window.setInterval(
      () => {
        setActiveIndex((current) => ((current ?? -1) + 1) % images.length)
      },
      clamp(cycleSeconds, 2, 12) * 1000,
    )

    return () => window.clearInterval(timer)
  }, [cycleRevision, cycleSeconds, images.length, mobileMode, reduceMotion])

  useLayoutEffect(() => {
    const root = rootRef.current
    const frame = frameRef.current
    const rail = railRef.current
    const stage = stageRef.current
    if (!root || !frame || !rail || !stage || !images.length) return

    if (randomizedLayoutsRef.current?.count !== images.length) {
      randomizedLayoutsRef.current = {
        count: images.length,
        desktop: randomizeLayouts(desktopLayouts, images.length),
        mobile: randomizeLayouts(mobileLayouts, images.length),
      }
    }

    let animationFrame = 0
    let frameTime: number | null = null
    let currentProgress = 0
    let targetProgress = 0
    let isMobile = false
    let rootTop = 0
    let railTop = 0
    let startHeight = 0
    let collapseTravel = 1
    let collapsedStageHeight = 0
    const released = new Map<number, { x: number; y: number }>()
    let layers: Array<{
      element: HTMLButtonElement
      left: number
      top: number
      endLeft: number
      endTop: number
      index: number
    }> = []
    let stripHeight = 80

    const paint = (amount: number) => {
      const progress = currentProgress
      // The reference starts aligning the images before the crop becomes prominent.
      const positionProgress = 1 - (1 - progress) ** 1.35
      const frameProgress = progress ** 1.2
      const height = lerp(startHeight, stripHeight, frameProgress)
      const nextHeight = `${lerp(railTop + startHeight, collapsedStageHeight, frameProgress)}px`
      const nextClip = `inset(0 0 ${startHeight - height}px 0)`
      if (stage.style.height !== nextHeight) stage.style.height = nextHeight
      if (frame.style.clipPath !== nextClip) frame.style.clipPath = nextClip
      const collapsed = String(progress === 1)
      if (frame.dataset.collapsed !== collapsed) frame.dataset.collapsed = collapsed

      const drag = dragRef.current
      const bounds = drag ? frame.getBoundingClientRect() : null
      const weight = 1 - positionProgress
      for (const { element, index, left, top, endLeft, endTop } of layers) {
        const baseX = lerp(left, endLeft, positionProgress)
        const baseY = lerp(top, endTop, positionProgress)
        const offset = dragOffsetsRef.current[index]
        let x = baseX + (offset?.x ?? 0) * weight
        let y = baseY + (offset?.y ?? 0) * weight
        if (drag?.index === index && bounds) {
          released.delete(index)
          x = drag.x - bounds.left - drag.grabX
          y = drag.y - bounds.top - drag.grabY
          if (drag.ended) {
            dragOffsetsRef.current[index] = { x: x - baseX, y: y - baseY }
            released.set(index, { x, y })
            dragRef.current = null
            setActiveIndex(hoveredIndexRef.current ?? focusedIndexRef.current)
          }
        } else {
          const release = released.get(index)
          if (release) {
            if (Math.hypot(release.x - x, release.y - y) < 0.5 || reduceMotion) {
              released.delete(index)
            } else {
              release.x = x = lerp(release.x, x, amount)
              release.y = y = lerp(release.y, y, amount)
            }
          }
        }
        const transform = translate(x, y)
        if (element.style.transform !== transform) element.style.transform = transform
      }
    }

    const animate = (now: number) => {
      animationFrame = 0
      const elapsed = frameTime === null ? 16 : Math.max(0, now - frameTime)
      const amount = reduceMotion ? 1 : 1 - Math.exp(-elapsed / 34)
      const progress = lerp(currentProgress, targetProgress, amount)
      currentProgress = Math.abs(progress - targetProgress) <= 0.001 ? targetProgress : progress
      paint(amount)
      if (currentProgress !== targetProgress || released.size) {
        frameTime = now
        scheduleFrame()
      } else {
        frameTime = null
      }
    }

    const scheduleFrame = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(animate)
    }

    const readProgress = () => isMobile ? 0 : clamp((window.scrollY - rootTop) / collapseTravel)

    const measure = () => {
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      isMobile = viewportWidth < 1024
      const pagePadding = isMobile ? 24 : 64
      const headerBottom =
        document.querySelector<HTMLElement>('header')?.getBoundingClientRect().bottom ||
        (isMobile ? 88 : 112)
      railTop = headerBottom + 20
      startHeight = Math.max(viewportHeight - railTop - 48, isMobile ? 440 : 420)
      const width = viewportWidth - pagePadding * 2
      stripHeight = clamp(width * 0.08, 72, 104)
      const segmentWidth = width / images.length
      rootTop = root.getBoundingClientRect().top + window.scrollY
      const fullTravel = Math.max(1, startHeight - stripHeight)
      collapseTravel = Math.min(fullTravel, clamp(fullTravel * 0.52, 144, 260))
      const stripTravel = Math.min(fullTravel, collapseTravel + 48)
      collapsedStageHeight = railTop + stripHeight + stripTravel
      rail.style.setProperty('--collage-top', `${railTop}px`)
      rail.style.height = isMobile ? '0px' : `${stripHeight}px`
      frame.style.left = `${pagePadding}px`
      frame.style.width = `${width}px`
      frame.style.height = `${startHeight}px`
      const layouts = isMobile
        ? randomizedLayoutsRef.current!.mobile
        : randomizedLayoutsRef.current!.desktop
      layers = layerRefs.current.flatMap((element, index) => {
        if (!element) return []
        const layout = layouts[index % layouts.length]
        const image = images[index]
        const sizeKey = `${image.id}:${image.src}:${image.width}:${image.height}`
        let size = imageSizesRef.current.get(sizeKey)
        if (!size) {
          const scale = Math.min(
            ((layout.width / 100) * width) / image.width,
            ((layout.height / 100) * startHeight) / image.height,
            1,
          )
          size = { width: image.width * scale, height: image.height * scale }
          imageSizesRef.current.set(sizeKey, size)
        }
        // Establish each photo's display size once, preserving its source ratio.
        // Resizing the viewport only repositions photos; it doesn't reshape them.
        const layerWidth = size.width
        const height = size.height
        const left = clamp((layout.left / 100) * width, 0, Math.max(0, width - layerWidth))
        const top = clamp((layout.top / 100) * startHeight, 0, Math.max(0, startHeight - height))
        element.style.width = `${layerWidth}px`
        element.style.height = `${height}px`
        return [{
          element,
          left,
          top,
          endLeft: segmentWidth * (index + 0.5) - layerWidth / 2,
          endTop: (stripHeight - height) / 2,
          index,
        }]
      })
      if (layers.length) {
        const left = Math.min(...layers.map((layer) => layer.left))
        const right = Math.max(...layers.map((layer) => layer.left + parseFloat(layer.element.style.width)))
        const top = Math.min(...layers.map((layer) => layer.top))
        const bottom = Math.max(...layers.map((layer) => layer.top + parseFloat(layer.element.style.height)))
        const offsetX = (width - (right - left)) / 2 - left
        const offsetY = (startHeight - (bottom - top)) / 2 - top
        for (const layer of layers) {
          layer.left += offsetX
          layer.top += offsetY
        }
      }
      currentProgress = targetProgress = readProgress()
      released.clear()
      paint(1)
    }

    const onScroll = () => {
      if (isMobile) return
      targetProgress = readProgress()
      if (reduceMotion) {
        currentProgress = targetProgress
        paint(1)
      } else if (currentProgress !== targetProgress || dragRef.current) {
        scheduleFrame()
      }
    }

    scheduleFrameRef.current = scheduleFrame
    measure()
    setReady(true)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      scheduleFrameRef.current = null
      window.cancelAnimationFrame(animationFrame)
      const drag = dragRef.current
      const layer = layers.find(({ index }) => index === drag?.index)?.element
      dragRef.current = null
      if (drag && layer?.hasPointerCapture(drag.pointerId)) layer.releasePointerCapture(drag.pointerId)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
    }
  }, [images, reduceMotion])

  if (!images.length) {
    return (
      <section data-about-hero ref={rootRef}>
        <div aria-hidden="true" className="h-24 lg:h-32" />
        {children}
      </section>
    )
  }

  return (
    <section className="relative [overflow-anchor:none]" data-about-hero ref={rootRef}>
      <div className="relative isolate h-dvh overflow-clip" data-about-collage-stage ref={stageRef}>
      <div
        className="pointer-events-none absolute inset-x-0 top-[var(--collage-top)] h-0 lg:sticky"
        ref={railRef}
      >
      <div
        className={`pointer-events-auto absolute isolate overflow-hidden bg-white lg:data-[collapsed=true]:pointer-events-none ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
        data-about-collage
        ref={frameRef}
      >
        {images.map((image, index) => {
          const active = activeIndex === index

          return (
            <button
              aria-label={image.label?.trim() || image.alt || `Collage image ${index + 1}`}
              className={`absolute top-0 left-0 cursor-grab touch-pan-y overflow-hidden transition-[opacity,box-shadow] duration-150 ease-out active:cursor-grabbing focus-visible:z-[60] motion-reduce:transition-none lg:touch-none ${
                active
                  ? 'mix-blend-normal opacity-100 shadow-[0_12px_40px_rgba(42,23,61,0.2)]'
                  : 'mix-blend-darken opacity-40'
              }`}
              key={image.id}
              onBlur={() => {
                focusedIndexRef.current = null
                if (!mobileMode && !dragRef.current) setActiveIndex(hoveredIndexRef.current)
              }}
              onClick={() => {
                if (!mobileMode) return
                setActiveIndex(index)
                setCycleRevision((value) => value + 1)
              }}
              onFocus={() => {
                focusedIndexRef.current = index
                if (!dragRef.current) setActiveIndex(index)
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return
                hoveredIndexRef.current = index
                if (!dragRef.current) setActiveIndex(index)
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== 'mouse') return
                if (hoveredIndexRef.current === index) hoveredIndexRef.current = null
                if (!dragRef.current) setActiveIndex(hoveredIndexRef.current ?? focusedIndexRef.current)
              }}
              onPointerDown={(event) => startDrag(index, event)}
              onPointerMove={(event) => moveDrag(index, event)}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
              onLostPointerCapture={stopDrag}
              ref={(element) => {
                layerRefs.current[index] = element
              }}
              style={{ zIndex: active ? 50 : index + 1 }}
              type="button"
            >
              <CollageImage active={active} image={image} />
            </button>
          )
        })}
      </div>
      </div>
      </div>
      {children}
    </section>
  )
}
