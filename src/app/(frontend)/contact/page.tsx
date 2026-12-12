import { getPayload } from 'payload'

import { ContactCollage, type ContactPhoto } from '@/components/contact/ContactCollage'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import type { Media } from '@/payload-types'
import config from '@/payload.config'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'Contact',
  'Get in touch with composer Aftab Darvishi or contact her publisher for enquiries about her music and scores.',
  '/contact',
)

export const dynamic = 'force-dynamic'

function photo(value: number | Media | null | undefined): ContactPhoto | null {
  if (!value || typeof value !== 'object' || !value.url) return null
  return {
    src: value.url,
    alt: value.alt,
    width: value.width || 1200,
    height: value.height || 1200,
  }
}

export default async function ContactPage() {
  const payload = await getPayload({ config })
  const contact = await payload.findGlobal({ slug: 'contact', depth: 1 })
  return (
    <main className="flex min-h-dvh flex-col bg-white text-primary-accent">
      <SiteHeader currentPage="contact" />
      <ContactCollage
        contact={{
          emailLabel: contact.emailLabel,
          email: contact.email,
          publisherLabel: contact.publisherLabel,
          publisherEmail: contact.publisherEmail,
          customCard: contact.customCard,
          portrait: photo(contact.portraitImage),
          landscape: photo(contact.landscapeImage),
        }}
      />
      <SiteFooter />
    </main>
  )
}
