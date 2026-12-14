'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

type Point = { x: number; y: number; time: number }
type Position = { x: number; y: number }

const lifetime = 420
const maximumLength = 170
const leadDistance = 14
const triggerSpeed = 5
const steps = 28

export function CursorTrail() {
  const pathname = usePathname()
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const path = pathRef.current
    if (pathname === '/' || !svg || !path) return
    const media = window.matchMedia(
      '(min-width: 64rem) and (prefers-reduced-motion: no-preference)',
    )
    let points: Point[] = []
    let rendered: Position[] = []
    let previous: Point | null = null
    let lastFastMove = 0
    let lastFrame = 0
    let frame: number | null = null

    function clear() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      points = []
      rendered = []
      previous = null
      lastFrame = 0
      path!.setAttribute('d', '')
      path!.style.opacity = '0'
    }

    function resize() {
      clear()
      const bounds = svg!.getBoundingClientRect()
      svg!.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`)
    }

    function pointBehind(distance: number): Position {
      for (let i = points.length - 1; i > 0; i--) {
        const a = points[i - 1]
        const b = points[i]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const length = Math.hypot(dx, dy)
        if (length === 0) continue
        if (distance <= length) {
          return { x: b.x - (dx * distance) / length, y: b.y - (dy * distance) / length }
        }
        distance -= length
      }
      return points[0]
    }

    const coordinates = (point: Position) => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`
    function edge(points: Position[]) {
      let result = ''
      for (let i = 1; i < points.length - 1; i++) {
        result += `Q${coordinates(points[i])} ${coordinates({
          x: (points[i].x + points[i + 1].x) / 2,
          y: (points[i].y + points[i + 1].y) / 2,
        })}`
      }
      return result + `L${coordinates(points[points.length - 1])}`
    }

    function animate(now: number) {
      frame = null
      const fade = Math.max(0, 1 - Math.max(0, now - lastFastMove - 70) / (lifetime - 70))
      points = points.filter((point) => now - point.time < lifetime)
      if (!media.matches || fade === 0 || points.length < 2) {
        clear()
        return
      }
      let total = 0
      for (let i = 1; i < points.length; i++) {
        total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
      }
      const length = Math.min(maximumLength, total - leadDistance)
      if (length < 8) {
        path!.style.opacity = '0'
        frame = requestAnimationFrame(animate)
        return
      }

      const delta = Math.min(40, lastFrame ? now - lastFrame : 16.67)
      const follow = 1 - Math.pow(0.55, delta / 16.67)
      lastFrame = now
      const targets = Array.from({ length: steps + 1 }, (_, index) =>
        pointBehind(leadDistance + (1 - index / steps) * length),
      )
      rendered = targets.map((target, index) => {
        const current = rendered[index]
        return current
          ? {
              x: current.x + (target.x - current.x) * follow,
              y: current.y + (target.y - current.y) * follow,
            }
          : target
      })

      const left: Position[] = []
      const right: Position[] = []
      rendered.forEach((point, index) => {
        const before = rendered[Math.max(0, index - 1)]
        const after = rendered[Math.min(steps, index + 1)]
        const dx = after.x - before.x
        const dy = after.y - before.y
        const distance = Math.hypot(dx, dy) || 1
        const profile = Math.sin((index / steps) * Math.PI)
        const bow = profile * Math.min(7, length * 0.045)
        const halfWidth = Math.pow(profile, 0.85) * 3.2 * fade
        const x = point.x - (dy / distance) * bow
        const y = point.y + (dx / distance) * bow
        left.push({ x: x - (dy / distance) * halfWidth, y: y + (dx / distance) * halfWidth })
        right.push({ x: x + (dy / distance) * halfWidth, y: y - (dx / distance) * halfWidth })
      })
      right.reverse()
      // One closed ribbon: pointed ends, a wider middle and no separate stamps.
      path!.setAttribute('d', `M${coordinates(left[0])}${edge(left)}${edge(right)}Z`)
      path!.style.opacity = String(fade * 0.5)
      frame = requestAnimationFrame(animate)
    }

    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== 'mouse' || event.buttons !== 0) {
        clear()
        return
      }
      const point = { x: event.clientX, y: event.clientY, time: performance.now() }
      const last = previous
      previous = point
      if (!last) return
      const speed =
        Math.hypot(point.x - last.x, point.y - last.y) / Math.max(1, point.time - last.time)
      if (speed >= triggerSpeed) {
        lastFastMove = point.time
      } else if (frame === null || speed < 0.15 || point.time - lastFastMove > 70) {
        return
      }
      if (!points.length) points.push(last)
      const recorded = points[points.length - 1]
      if (Math.hypot(point.x - recorded.x, point.y - recorded.y) >= 3) points.push(point)
      if (points.length > 140) points = points.slice(-140)
      if (points.length > 1 && frame === null) frame = requestAnimationFrame(animate)
    }

    resize()
    media.addEventListener('change', resize)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', clear, { passive: true })
    window.addEventListener('scroll', clear, { passive: true })
    window.addEventListener('blur', clear)
    document.addEventListener('pointerleave', clear)
    document.addEventListener('visibilitychange', clear)
    return () => {
      clear()
      media.removeEventListener('change', resize)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', clear)
      window.removeEventListener('scroll', clear)
      window.removeEventListener('blur', clear)
      document.removeEventListener('pointerleave', clear)
      document.removeEventListener('visibilitychange', clear)
    }
  }, [pathname])

  if (pathname === '/') return null
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] size-full motion-reduce:hidden"
      data-cursor-trail
      ref={svgRef}
    >
      <path d="" fill="var(--color-light-accent)" ref={pathRef} style={{ opacity: 0 }} />
    </svg>
  )
}
