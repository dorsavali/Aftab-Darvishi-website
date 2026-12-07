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
    { name: 'portraitImage', label: 'Vertical photo', type: 'upload', relationTo: 'media' },
    { name: 'landscapeImage', label: 'Horizontal photo', type: 'upload', relationTo: 'media' },
  ],
}
