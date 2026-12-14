import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import { CursorTrail } from '@/components/layout/CursorTrail'
import { inclusiveSans, literata } from '@/styles/fonts'
import '@/styles/globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers()
  const host = requestHeaders.get('host') || 'localhost:3000'
  const protocol = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https'

  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: 'Aftab Darvishi | Composer',
    applicationName: 'Aftab Darvishi',
    authors: [{ name: 'Aftab Darvishi' }],
  }
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inclusiveSans.variable} ${literata.variable}`}>
      <body className="type-body bg-white text-black">
        {children}
        <CursorTrail />
      </body>
    </html>
  )
}
