'use client'

import {
  useRef,
  type CSSProperties,
  type PointerEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { DuotoneImage } from '@/components/home/DuotoneImage'
import styles from './contact.module.css'

export type ContactPhoto = { src: string; alt: string; width: number; height: number }
type ContactData = {
  emailLabel: string
  email: string
  publisherLabel: string
  publisherEmail: string
  customCard?: { title?: string | null; url?: string | null } | null
  portrait: ContactPhoto | null
  landscape: ContactPhoto | null
}

function Draggable({
  children,
  className,
  label,
  order,
}: {
  children: ReactNode
  className: string
  label: string
  order: number
}) {
  const element = useRef<HTMLDivElement>(null)
  const offset = useRef({ x: 0, y: 0 })
  const drag = useRef<{ pointer: number; x: number; y: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  function position(x: number, y: number) {
    const node = element.current
    if (!node?.parentElement) return
    const parent = node.parentElement
    offset.current = {
      x: Math.max(
        -node.offsetLeft,
        Math.min(x, parent.clientWidth - node.offsetLeft - node.offsetWidth),
      ),
      y: Math.max(
        -node.offsetTop,
        Math.min(y, parent.clientHeight - node.offsetTop - node.offsetHeight),
      ),
    }
    node.style.setProperty('--drag-x', `${offset.current.x}px`)
    node.style.setProperty('--drag-y', `${offset.current.y}px`)
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (
      !current.moved &&
      Math.hypot(
        event.clientX - current.x - offset.current.x,
        event.clientY - current.y - offset.current.y,
      ) < 4
    )
      return
    if (!current.moved) event.currentTarget.setPointerCapture(event.pointerId)
    current.moved = true
    event.currentTarget.dataset.dragging = 'true'
    position(event.clientX - current.x, event.clientY - current.y)
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || drag.current.pointer !== event.pointerId) return
    suppressClick.current = drag.current.moved
    drag.current = null
    delete event.currentTarget.dataset.dragging
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    if (event.key === 'Escape') {
      position(0, 0)
      return
    }
    const direction = arrows[event.key]
    if (!direction) return
    event.preventDefault()
    const step = event.shiftKey ? 20 : 5
    position(offset.current.x + direction[0] * step, offset.current.y + direction[1] * step)
  }
  return (
    <div
      aria-label={label}
      aria-describedby="contact-drag-help"
      className={`${styles.item} ${className}`}
      onClickCapture={(event) => {
        if (suppressClick.current) {
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }
      }}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={keyboard}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) end(event)
      }}
      onPointerCancel={end}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return
        suppressClick.current = false
        drag.current = {
          pointer: event.pointerId,
          x: event.clientX - offset.current.x,
          y: event.clientY - offset.current.y,
          moved: false,
        }
      }}
      onPointerMove={move}
      onPointerUp={end}
      ref={element}
      role="group"
      style={{ '--layer': order } as CSSProperties}
      tabIndex={0}
    >
      {children}
    </div>
  )
}

export function ContactCollage({ contact }: { contact: ContactData }) {
  const customTitle = contact.customCard?.title?.trim()
  const customUrl = contact.customCard?.url?.trim()
  return (
    <section aria-label="Contact" className={styles.section}>
      <p className="sr-only" id="contact-drag-help">
        Drag with a mouse or finger to move each item, or focus it and use the arrow keys. Escape
        resets its position.
      </p>
      <div className={styles.stage}>
        {contact.landscape && (
          <Draggable className={styles.landscape} label={contact.landscape.alt} order={1}>
            <DuotoneImage {...contact.landscape} className="size-full" aspectRatio="auto" />
          </Draggable>
        )}
        {contact.portrait && (
          <Draggable className={styles.portrait} label={contact.portrait.alt} order={2}>
            <DuotoneImage {...contact.portrait} className="size-full" aspectRatio="auto" />
          </Draggable>
        )}
        {contact.email?.trim() && (
          <Draggable
            className={`${styles.card} ${styles.email}`}
            label={contact.emailLabel}
            order={3}
          >
            {contact.emailLabel?.trim() && <p>{contact.emailLabel}</p>}
            <a draggable={false} href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </Draggable>
        )}
        {contact.publisherEmail?.trim() && (
          <Draggable
            className={`${styles.card} ${styles.publisher}`}
            label={contact.publisherLabel}
            order={4}
          >
            {contact.publisherLabel?.trim() && <p>{contact.publisherLabel}</p>}
            <a draggable={false} href={`mailto:${contact.publisherEmail}`}>
              {contact.publisherEmail}
            </a>
          </Draggable>
        )}
        {customTitle && customUrl && (
          <Draggable className={`${styles.card} ${styles.custom}`} label={customTitle} order={5}>
            <p>{customTitle}</p>
            <a
              draggable={false}
              href={customUrl}
              target={/^https?:\/\//i.test(customUrl) ? '_blank' : undefined}
              rel={/^https?:\/\//i.test(customUrl) ? 'noopener noreferrer' : undefined}
            >
              {customUrl}
            </a>
          </Draggable>
        )}
      </div>
    </section>
  )
}
