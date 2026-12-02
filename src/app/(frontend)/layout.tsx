import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { inclusiveSans, literata } from '@/styles/fonts'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Aftab Darvishi',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inclusiveSans.variable} ${literata.variable}`}>
      <body className="type-body bg-white text-black">{children}</body>
    </html>
  )
}
