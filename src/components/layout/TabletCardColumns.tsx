import { Children, type ReactNode } from 'react'

export function TabletCardColumns({
  children,
  className,
}: {
  children: ReactNode
  className: string
}) {
  const cards = Children.toArray(children)

  return (
    <>
      <div className="md:hidden lg:block">
        <div className={className}>{cards}</div>
      </div>
      <div className="hidden grid-cols-2 items-start gap-6 md:grid lg:hidden">
        {[0, 1].map((column) => (
          <div className="flex min-w-0 flex-col gap-6" key={column}>
            {cards.filter((_, index) => index % 2 === column)}
          </div>
        ))}
      </div>
    </>
  )
}
