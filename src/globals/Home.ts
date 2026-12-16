import type { GlobalConfig } from 'payload'

import { isSoundCloudTrack, parseTrackUrl } from '@/lib/track-url'

function isValidCardLink(value: string | null | undefined) {
  if (!value?.trim()) return true
  if (value.startsWith('/')) return true

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) || 'Enter a valid URL or internal path.'
  } catch {
    return 'Enter a valid URL or internal path.'
  }
}

type CardPlacement = {
  desktopColumn?: string | null
}

function hasTwoCardsPerColumn(cards: CardPlacement[] | null | undefined) {
  if (!cards?.length) return true

  const counts = new Map<string, number>()
  for (const card of cards) {
    if (!card.desktopColumn) return 'Choose a desktop column for every card.'

    const count = (counts.get(card.desktopColumn) || 0) + 1
    if (count > 2) return `Column ${card.desktopColumn} can contain at most two cards.`
    counts.set(card.desktopColumn, count)
  }

  return true
}

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Home',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero & Audio',
          fields: [
            {
              name: 'video',
              label: 'Video',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { in: ['video/mp4', 'video/webm'] } },
              admin: {
                description:
                  'Upload an MP4 or WebM, or select a video from Media for the Home background.',
              },
            },
            {
              name: 'videoUrl',
              type: 'text',
              admin: { hidden: true },
            },
            {
              name: 'audioSource',
              label: 'Sound source',
              type: 'select',
              defaultValue: 'separate',
              required: true,
              options: [
                { label: 'Separate music (upload or SoundCloud)', value: 'separate' },
                { label: 'Video soundtrack', value: 'video' },
              ],
              admin: {
                description:
                  'Choose which source the sound button controls. Home always starts muted; visitors enable sound with the button.',
              },
            },
            {
              name: 'audioTrack',
              label: 'Audio file',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'audio/' } },
              admin: {
                condition: (data) => data.audioSource !== 'video',
                description: 'Upload an audio file or select a track from Media to play on Home.',
              },
            },
            {
              name: 'soundCloudUrl',
              label: 'SoundCloud URL',
              type: 'text',
              admin: {
                condition: (data) => data.audioSource !== 'video',
                description:
                  'Paste the full SoundCloud track URL to use it instead of the audio file.',
              },
              validate: (value: string | null | undefined) => {
                if (!value?.trim()) return true

                const url = parseTrackUrl(value)
                return (url && isSoundCloudTrack(url)) || 'Enter a full HTTPS SoundCloud track URL.'
              },
            },
            {
              name: 'trackLink',
              label: 'Track link',
              type: 'text',
              admin: {
                description:
                  'Optional destination for the track title. Leave blank to open the selected video, SoundCloud track or audio file.',
              },
              validate: (value: string | null | undefined) =>
                !value?.trim() || Boolean(parseTrackUrl(value)) || 'Enter a valid HTTPS link.',
            },
            {
              name: 'audioTitle',
              label: 'Track title',
              type: 'text',
              admin: { description: 'The clickable track name shown under Now Playing.' },
            },
            {
              name: 'audioSubtitle',
              type: 'text',
              admin: { hidden: true },
            },
            {
              name: 'showAudioCard',
              label: 'Show sound controls on Home',
              type: 'checkbox',
              defaultValue: true,
              admin: { description: 'Show the sound button and optional track title on Home.' },
            },
            {
              name: 'audioAutoplay',
              label: 'Start separate track on entry (muted)',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                condition: (data) => data.audioSource !== 'video',
                description:
                  'Try to start the separate track silently when Home opens. Sound stays muted until the visitor clicks the sound button.',
              },
            },
          ],
        },
        {
          label: 'News & Highlights Cards',
          fields: [
            {
              name: 'cards',
              label: 'Home cards',
              type: 'array',
              maxRows: 8,
              validate: hasTwoCardsPerColumn,
              labels: {
                singular: 'Card',
                plural: 'Cards',
              },
              admin: {
                description:
                  'Add up to eight cards and drag them into their mobile reading order. Each desktop column can contain two cards.',
                initCollapsed: true,
                isSortable: true,
              },
              fields: [
                {
                  name: 'adminLabel',
                  label: 'Internal name',
                  type: 'text',
                  admin: {
                    description:
                      'Only used to recognize this card in Payload; it is not shown on the website.',
                  },
                },
                {
                  name: 'image',
                  label: 'Image',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Optional. Images are cropped without stretching when their displayed height exceeds 240px. Alt text comes from the Media item.',
                  },
                },
                {
                  name: 'title',
                  label: 'Title',
                  type: 'text',
                },
                {
                  name: 'text',
                  label: 'Text',
                  type: 'textarea',
                  maxLength: 250,
                  admin: {
                    components: {
                      Field: '@/components/admin/HomeCardTextField#HomeCardTextField',
                    },
                  },
                },
                {
                  name: 'link',
                  label: 'Link',
                  type: 'group',
                  fields: [
                    {
                      name: 'label',
                      label: 'Link label',
                      type: 'text',
                    },
                    {
                      name: 'url',
                      label: 'URL',
                      type: 'text',
                      validate: isValidCardLink,
                    },
                    {
                      name: 'newTab',
                      label: 'Open in a new tab',
                      type: 'checkbox',
                      defaultValue: false,
                    },
                  ],
                },
                {
                  name: 'tabletColumn',
                  label: 'Tablet column',
                  type: 'select',
                  defaultValue: 'auto',
                  options: [
                    { label: 'Automatic', value: 'auto' },
                    { label: 'Left', value: 'left' },
                    { label: 'Right', value: 'right' },
                  ],
                  admin: {
                    description:
                      'Choose a column for tablet screens only. Cards keep their relative order within each column. Mobile and desktop are unchanged.',
                  },
                },
                {
                  name: 'desktopColumn',
                  label: 'Desktop column',
                  type: 'select',
                  options: [
                    { label: 'Column 1', value: '1' },
                    { label: 'Column 2', value: '2' },
                    { label: 'Column 3', value: '3' },
                    { label: 'Column 4', value: '4' },
                  ],
                  admin: {
                    description:
                      'Mobile follows the drag-and-drop order above. Every desktop column accepts a maximum of two cards.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
