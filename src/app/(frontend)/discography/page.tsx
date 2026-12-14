import { getPayload } from 'payload'

import { DiscographyExplorer, type AlbumItem } from '@/components/discography/DiscographyExplorer'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import config from '@/payload.config'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'Discography',
  'Discover albums and recordings featuring the music of Aftab Darvishi, with featured releases, contributions, listening links and purchase information.',
  '/discography',
)

export const dynamic = 'force-dynamic'

export default async function DiscographyPage() {
  const payload = await getPayload({ config })
  const discography = await payload.findGlobal({ slug: 'discography', depth: 1 })
  const albums: AlbumItem[] = (discography.albums || []).map((album, index) => {
    const cover = typeof album.coverImage === 'object' ? album.coverImage : null
    return {
      id: album.id || `album-${index}`,
      title: album.title,
      year: album.year,
      artists: album.artists,
      category: album.category,
      featured: album.featured,
      publisher: album.publisher,
      purchaseUrl: album.purchaseUrl,
      spotifyUrl: album.spotifyUrl,
      appleMusicUrl: album.appleMusicUrl,
      cover: cover?.url
        ? {
            src: cover.url,
            alt: cover.alt,
            width: cover.width || 1200,
            height: cover.height || 1200,
          }
        : null,
    }
  })

  return (
    <main className="flex min-h-dvh flex-col bg-white text-primary-accent">
      <SiteHeader currentPage="discography" />
      <DiscographyExplorer albums={albums} />
      <SiteFooter />
    </main>
  )
}
