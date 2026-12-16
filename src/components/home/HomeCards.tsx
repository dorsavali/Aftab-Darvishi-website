import type { Home, Media } from '@/payload-types'

import { DuotoneImage } from './DuotoneImage'

type HomeCard = NonNullable<Home['cards']>[number]

function CardLink({ card }: { card: HomeCard }) {
  const label = card.link?.label?.trim()
  if (!label) return null

  const className =
    'type-overline mt-5 inline-block cursor-pointer text-current underline-offset-2 transition-colors duration-200 motion-reduce:transition-none'
  const url = card.link?.url?.trim()

  if (!url) return null

  return (
    <a
      className={className}
      href={url}
      rel={card.link?.newTab ? 'noreferrer' : undefined}
      target={card.link?.newTab ? '_blank' : undefined}
    >
      {label}
    </a>
  )
}

function Card({ card }: { card: HomeCard }) {
  const image = typeof card.image === 'object' ? (card.image as Media) : null
  const hasBody = Boolean(
    card.title?.trim() || card.text?.trim() || (card.link?.label?.trim() && card.link.url?.trim()),
  )

  return (
    <article className="home-card break-inside-avoid border-2 border-primary-accent bg-white text-primary-accent transition-colors duration-300 ease-out motion-reduce:transition-none">
      {image?.url && (
        <DuotoneImage
          alt={image.alt}
          height={image.height || 900}
          src={image.url}
          width={image.width || 1200}
        />
      )}
      {hasBody && (
        <div className="px-6 py-6 lg:px-5 lg:py-5">
          {card.title?.trim() && <h2 className="type-h2">{card.title}</h2>}
          {card.text?.trim() && (
            <p className={`${card.title?.trim() ? 'mt-4' : ''} type-caption whitespace-pre-line`}>
              {card.text}
            </p>
          )}
          <CardLink card={card} />
        </div>
      )}
    </article>
  )
}

function splitIntoColumns(cards: HomeCard[]) {
  const columns: HomeCard[][] = [[], [], [], []]

  cards.slice(0, 8).forEach((card) => {
    const selected = Number(card.desktopColumn)
    const preferred = selected >= 1 && selected <= 4 ? selected - 1 : -1
    const available = columns.findIndex((column) => column.length < 2)
    const column = preferred >= 0 && columns[preferred].length < 2 ? preferred : available

    if (column >= 0) columns[column].push(card)
  })

  return columns
}

export function HomeCards({ cards }: { cards: HomeCard[] }) {
  const visibleCards = cards
    .filter((card) => {
      const image = typeof card.image === 'object' ? card.image : null
      return (
        image?.url ||
        card.title?.trim() ||
        card.text?.trim() ||
        (card.link?.label?.trim() && card.link.url?.trim())
      )
    })
    .slice(0, 8)
  if (!visibleCards.length) return null
  const columns = splitIntoColumns(visibleCards)
  const tabletColumns: HomeCard[][] = [[], []]
  visibleCards.forEach((card, index) => {
    const column = card.tabletColumn === 'left' ? 0 : card.tabletColumn === 'right' ? 1 : index % 2
    tabletColumns[column].push(card)
  })
  const lastLeftCard = tabletColumns[0].at(-1)
  const lastLeftImage = typeof lastLeftCard?.image === 'object' ? lastLeftCard.image : null
  if (
    lastLeftCard &&
    !lastLeftImage?.url &&
    (!lastLeftCard.tabletColumn || lastLeftCard.tabletColumn === 'auto')
  ) {
    tabletColumns[0].pop()
    tabletColumns[1].push(lastLeftCard)
  }

  return (
    <section
      className="relative z-10 min-h-dvh bg-white px-page-mobile pt-36 pb-16 text-primary-accent lg:px-page-desktop lg:pt-40 lg:pb-24"
      data-home-cards-panel
    >
      <div className="flex flex-col gap-6 md:hidden">
        {visibleCards.map((card, index) => (
          <Card card={card} key={card.id || `${card.adminLabel || 'card'}-${index}`} />
        ))}
      </div>

      <div className="hidden grid-cols-2 items-start gap-6 md:grid lg:hidden">
        {tabletColumns.map((column, columnIndex) => (
          <div className="flex min-w-0 flex-col gap-6" key={columnIndex}>
            {column.map((card, index) => (
              <Card
                card={card}
                key={card.id || `${card.adminLabel || `tablet-${columnIndex}`}-${index}`}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="hidden grid-cols-4 gap-6 lg:grid">
        {columns.map((column, columnIndex) => (
          <div
            className={`flex min-w-0 flex-col gap-6 ${columnIndex % 2 === 0 ? 'pt-3' : ''}`}
            key={columnIndex}
          >
            {column.map((card, index) => (
              <Card
                card={card}
                key={card.id || `${card.adminLabel || `column-${columnIndex}`}-${index}`}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
