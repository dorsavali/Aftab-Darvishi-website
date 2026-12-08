import type { GlobalConfig } from 'payload'

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Contact Page',
  access: { read: () => true },
  fields: [
    { name: 'emailLabel', type: 'text', defaultValue: 'Contact via email:', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'publisherLabel', type: 'text', defaultValue: 'Contact publisher:', required: true },
    { name: 'publisherEmail', type: 'email', required: true },
    {
      name: 'customCard',
      label: 'Optional contact box',
      type: 'group',
      admin: { description: 'Fill in a title and link to add an extra draggable contact box.' },
      validate: (value: unknown) => {
        const card = value as { title?: string; url?: string } | null
        return (
          Boolean(card?.title?.trim()) === Boolean(card?.url?.trim()) ||
          'Fill both the title and link, or leave both empty.'
        )
      },
      fields: [
        { name: 'title', type: 'text' },
        {
          name: 'url',
          label: 'Link',
          type: 'text',
          validate: (value: string | null | undefined) => {
            if (!value?.trim()) return true
            const link = value.trim()
            if (link.startsWith('/') && !link.startsWith('//')) return true
            try {
              return (
                ['http:', 'https:', 'mailto:'].includes(new URL(link).protocol) ||
                'Use an HTTP, HTTPS, mailto link or an internal path.'
              )
            } catch {
              return 'Enter a valid link.'
            }
          },
        },
      ],
    },
    { name: 'portraitImage', label: 'Vertical photo', type: 'upload', relationTo: 'media' },
    { name: 'landscapeImage', label: 'Horizontal photo', type: 'upload', relationTo: 'media' },
  ],
}
