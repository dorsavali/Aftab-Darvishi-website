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
  const rendererRef = useRef<ReturnType<typeof createVideoDuotone>>(null)
  const [rasterReady, setRasterReady] = useState(false)

  const drawDuotone = useCallback(() => {
    const source = imageRef.current
    const canvas = canvasRef.current
    if (!canvas || !source?.complete || !source.naturalWidth) return

    const density = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.round(canvas.clientWidth * density)
    const height = Math.round(canvas.clientHeight * density)
    if (!width || !height) return

    const renderer = rendererRef.current ??= createVideoDuotone(canvas, {
      contrast: 15,
      highlight: [245 / 255, 152 / 255, 46 / 255],
      shadow: [96 / 255, 36 / 255, 150 / 255],
    })
    if (!renderer) return

    canvas.width = width
    canvas.height = height
    renderer.draw(source, source.naturalWidth, source.naturalHeight)
    setRasterReady(true)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(drawDuotone)
    observer.observe(canvas)
    const handleContextLoss = (event: Event) => {
      event.preventDefault()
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
    }
  }, [drawDuotone])

  return (
    <>
      <Image
        alt={image.alt}
        className="object-cover object-center"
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
  const dragOffsetsRef = useRef<Array<{ x: number; y: number }>>([])
  const dragRef = useRef<{
    index: number
    originX: number
    originY: number
    pointerId: number
    startX: number
    startY: number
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
    if (event.pointerType !== 'mouse' || frameRef.current?.dataset.collapsed === 'true') return

    event.preventDefault()
    setActiveIndex(index)
    const offset = dragOffsetsRef.current[index] || { x: 0, y: 0 }
    dragRef.current = {
      index,
      originX: offset.x,
      originY: offset.y,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.index !== index || drag.pointerId !== event.pointerId) return

    const offset = {
      x: drag.originX + event.clientX - drag.startX,
      y: drag.originY + event.clientY - drag.startY,
    }
    dragOffsetsRef.current[index] = offset
    event.currentTarget.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`
  }

  function stopDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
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
    let shownProgress = 0
    let lastDrawnProgress = -1
    let isMobile = false
    let dockTravel = 1
    let collapseTravel = 1
    let rootTop = 0
    let railTop = 0
    let startHeight = 0
    let layers: Array<{
      element: HTMLButtonElement
      left: number
      top: number
      endLeft: number
      endTop: number
      index: number
    }> = []
    let stripHeight = 80

    const renderLayout = (now: number, immediate = false) => {
      animationFrame = 0
      const scrolled = window.scrollY - rootTop
      const progress = isMobile ? 0 : clamp(scrolled / collapseTravel)
      const target = reduceMotion ? Number(progress > 0) : progress + 0.45 * progress * (1 - progress)

      if (immediate || reduceMotion || isMobile) {
        shownProgress = target
      } else {
        // Wheel ticks can be discrete; follow their target with a short, refresh-rate-independent blend.
        const elapsed = frameTime === null ? 8 : Math.min(now - frameTime, 32)
        const catchUp = 1 - Math.exp(-elapsed / 34)
        shownProgress = lerp(shownProgress, target, catchUp)
        if (Math.abs(target - shownProgress) < 0.008) shownProgress = target
      }

      if (shownProgress !== target) {
        frameTime = now
        animationFrame = window.requestAnimationFrame(renderLayout)
      } else {
        frameTime = null
      }

      const height = lerp(startHeight, stripHeight, shownProgress)
      if (!isMobile) {
        // The sticky rail is bounded by the stage even when scroll paints before JS.
        const stageHeight = railTop + Math.min(startHeight, height + clamp(scrolled, 0, dockTravel))
        const nextHeight = `${stageHeight}px`
        if (stage.style.height !== nextHeight) stage.style.height = nextHeight
      }
      if (shownProgress === lastDrawnProgress) return
      if (lastDrawnProgress === 0 && shownProgress > 0) {
        dragRef.current = null
        setActiveIndex(null)
      }
      lastDrawnProgress = shownProgress

      rail.style.height = `${height}px`
      frame.style.clipPath = `inset(0 0 ${startHeight - height}px 0)`
      const collapsed = String(shownProgress === 1)
      const moving = String(shownProgress > 0)
      if (frame.dataset.collapsed !== collapsed) frame.dataset.collapsed = collapsed
      if (frame.dataset.moving !== moving) frame.dataset.moving = moving

      for (const { element, left, top, endLeft, endTop, index } of layers) {
        // Only the shared frame crops the row; each photo keeps its original box.
        element.style.translate = `${lerp(left, endLeft, shownProgress)}px ${lerp(top, endTop, shownProgress)}px`
        const offset = dragOffsetsRef.current[index] || { x: 0, y: 0 }
        if (offset.x || offset.y) {
          element.style.transform = `translate3d(${offset.x * (1 - shownProgress)}px, ${offset.y * (1 - shownProgress)}px, 0)`
        }
      }
    }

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
      const heroHeight = railTop + startHeight
      const fullTravel = Math.max(1, startHeight - stripHeight)
      collapseTravel = Math.min(fullTravel, clamp(fullTravel * 0.52, 144, 260))
      dockTravel = Math.min(fullTravel, collapseTravel + 48)
      stage.style.height = `${heroHeight}px`
      rail.style.setProperty('--collage-top', `${railTop}px`)
      frame.style.left = `${pagePadding}px`
      frame.style.width = `${width}px`
      frame.style.height = `${startHeight}px`
      const layouts = isMobile
        ? randomizedLayoutsRef.current!.mobile
        : randomizedLayoutsRef.current!.desktop
      layers = layerRefs.current.flatMap((element, index) => {
        if (!element) return []
        const layout = layouts[index % layouts.length]
        const layerWidth = (layout.width / 100) * width
        const height = (layout.height / 100) * startHeight
        element.style.width = `${layerWidth}px`
        element.style.height = `${height}px`
        return [{
          element,
          left: (layout.left / 100) * width,
          top: (layout.top / 100) * startHeight,
          endLeft: segmentWidth * (index + 0.5) - layerWidth / 2,
          endTop: (stripHeight - height) / 2,
          index,
        }]
      })
      lastDrawnProgress = -1
      window.cancelAnimationFrame(animationFrame)
      renderLayout(performance.now(), true)
    }

    const onScroll = () => {
      if (!isMobile && !animationFrame) animationFrame = window.requestAnimationFrame(renderLayout)
    }

    measure()
    setReady(true)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
    }
  }, [images.length, reduceMotion])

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
        className={`pointer-events-auto absolute isolate overflow-hidden bg-white lg:data-[moving=true]:pointer-events-none ${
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
              className={`absolute top-0 left-0 cursor-grab touch-pan-y overflow-hidden bg-primary-accent transition-[opacity,box-shadow] duration-150 ease-out active:cursor-grabbing focus-visible:z-[60] motion-reduce:transition-none lg:touch-none ${
                active
                  ? 'mix-blend-normal opacity-100 shadow-[0_12px_40px_rgba(42,23,61,0.2)]'
                  : 'mix-blend-darken opacity-40'
              }`}
              key={image.id}
              onBlur={() => !mobileMode && setActiveIndex(null)}
              onClick={() => {
                if (!mobileMode) return
                setActiveIndex(index)
                setCycleRevision((value) => value + 1)
              }}
              onFocus={() => setActiveIndex(index)}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setActiveIndex(index)
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse' && !dragRef.current) setActiveIndex(null)
              }}
              onPointerDown={(event) => startDrag(index, event)}
              onPointerMove={(event) => moveDrag(index, event)}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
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
