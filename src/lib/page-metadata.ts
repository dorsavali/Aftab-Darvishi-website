import type { Metadata } from 'next'

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = title ? `${title} | Aftab Darvishi` : 'Aftab Darvishi | Composer'

  return {
    title: { absolute: fullTitle },
    description,
    robots: { index: path === '/', follow: true },
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: 'Aftab Darvishi',
      locale: 'en_US',
      title: fullTitle,
      description,
      url: path,
      images: [{ url: '/icon.png', width: 256, height: 256, alt: 'Aftab Darvishi' }],
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description,
      images: [{ url: '/icon.png', alt: 'Aftab Darvishi' }],
    },
  }
}
