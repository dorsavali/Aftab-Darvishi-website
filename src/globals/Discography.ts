import type { GlobalConfig } from 'payload'

const externalUrl = (value: unknown) => {
  if (!value) return true
  try {
    return (
      ['http:', 'https:'].includes(new URL(String(value)).protocol) || 'Use an HTTP or HTTPS link.'
    )
  } catch {
    return 'Enter a valid URL.'
  }
}

export const Discography: GlobalConfig = {
  slug: 'discography',
  label: 'Discography Page',
  access: { read: () => true },
  fields: [
    {
      name: 'albums',
      type: 'array',
      labels: { singular: 'Album', plural: 'Albums' },
      admin: {
        initCollapsed: true,
        description: 'Drag albums into order. List and grid views use this same order.',
        components: { RowLabel: '@/components/admin/AlbumRowLabel#AlbumRowLabel' },
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'year',
          type: 'number',
          required: true,
          min: 1000,
          max: 9999,
          validate: (value: unknown) =>
            (typeof value === 'number' &&
              Number.isInteger(value) &&
              value >= 1000 &&
              value <= 9999) ||
            'Enter a four-digit year.',
        },
        { name: 'artists', type: 'text', required: true },
        {
          name: 'category',
          type: 'select',
          required: true,
          options: [
            { label: 'Featured', value: 'solo' },
            { label: 'Contribution', value: 'collaborative' },
          ],
        },
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: { mimeType: { contains: 'image/' } },
        },
        { name: 'featured', type: 'text' },
        { name: 'publisher', type: 'text' },
        { name: 'purchaseUrl', label: 'Purchase link', type: 'text', validate: externalUrl },
        { name: 'spotifyUrl', label: 'Spotify link', type: 'text', validate: externalUrl },
        { name: 'appleMusicUrl', label: 'Apple Music link', type: 'text', validate: externalUrl },
      ],
    },
  ],
}
