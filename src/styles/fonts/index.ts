import localFont from 'next/font/local'

export const gozaar = localFont({
  src: [
    { path: './gozaar/Gozaar-Regular.woff2', style: 'normal', weight: '400' },
    { path: './gozaar/Gozaar-Bold.woff2', style: 'normal', weight: '700' },
  ],
  variable: '--font-gozaar',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

export const inclusiveSans = localFont({
  src: [
    { path: './inclusive-sans.woff2', style: 'normal', weight: '300 700' },
    { path: './inclusive-sans-italic.woff2', style: 'italic', weight: '300 700' },
  ],
  variable: '--font-inclusive-sans',
  display: 'swap',
})

export const literata = localFont({
  src: './literata.woff2',
  weight: '200 900',
  variable: '--font-literata',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})
