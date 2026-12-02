'use client'

import { useEffect, useRef } from 'react'

const iconLayer =
  'absolute inset-0 bg-contain bg-center bg-no-repeat transition-opacity duration-200 motion-reduce:transition-none'

export function ScrollCue() {
  const activationBand = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const band = activationBand.current
    const hero = band?.closest('main')
    if (!band || !hero) return

    function update(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return

      const { top, bottom } = band.getBoundingClientRect()
      band.toggleAttribute('data-active', event.clientY >= top && event.clientY < bottom)
    }

    function reset() {
      band.removeAttribute('data-active')
    }

    hero.addEventListener('pointermove', update)
    hero.addEventListener('pointerleave', reset)

    return () => {
      hero.removeEventListener('pointermove', update)
      hero.removeEventListener('pointerleave', reset)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="group/scroll-cue pointer-events-none absolute inset-x-0 bottom-[12%] hidden h-1/6 lg:block"
      ref={activationBand}
    >
      <div className="pointer-events-none absolute top-1/2 right-page-desktop h-[34px] w-[117px] -translate-y-1/2">
        <span
          className={`${iconLayer} bg-[url('/icons/scroll-default.svg')] opacity-30 group-data-[active]/scroll-cue:opacity-0`}
          data-scroll="default"
        >
          <span className="absolute inset-x-0 bottom-0 h-3 bg-[url('/icons/scroll-hover.svg')] bg-bottom bg-no-repeat [background-size:117px_34px]" />
        </span>
        <span
          className={`${iconLayer} bg-[url('/icons/scroll-hover.svg')] opacity-0 group-data-[active]/scroll-cue:opacity-100`}
          data-scroll="hover"
        />
      </div>
    </div>
  )
}
