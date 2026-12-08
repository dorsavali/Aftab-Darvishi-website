import Link from 'next/link'

import { SiteMenu } from './SiteMenu'

export function SiteHeader({
  currentPage,
}: {
  currentPage: 'about' | 'contact' | 'discography' | 'home' | 'news' | 'works'
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-white px-page-mobile pt-6 pb-6 text-primary-accent lg:px-page-desktop lg:pt-8 lg:pb-8">
      <h1 className="type-site-title uppercase">
        <Link className="cursor-pointer" href="/">
          Aftab Darvishi
        </Link>
      </h1>
      <SiteMenu currentPage={currentPage} overVideo={false} />
    </header>
  )
}
