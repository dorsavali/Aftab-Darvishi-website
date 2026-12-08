import type { GlobalConfig } from 'payload'
import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

const biographyEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
})

function isValidLink(value: string | null | undefined) {
  if (!value?.trim()) return true
  if (value.startsWith('/')) return true

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) || 'Enter a valid URL or internal path.'
  } catch {
    return 'Enter a valid URL or internal path.'
  }
}

export const About: GlobalConfig = {
  slug: 'about',
  label: 'About Page',
  admin: {
    description: 'All text, images, downloads, and interview content used on the About page.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero Collage',
          description:
            'Images shown in the layered collage at the top of the About page. Drag rows to set their layer and mobile cycle order.',
          fields: [
            {
              name: 'heroImages',
              label: 'Collage images',
              type: 'array',
              minRows: 7,
              maxRows: 7,
              labels: {
                singular: 'Collage image',
                plural: 'Collage images',
              },
              admin: {
                description:
                  'Exactly seven images displayed as overlapping purple and yellow layers. Visitors can drag the layers, and their arrangement changes on every page load. On desktop, the hovered row becomes full color; on mobile, rows become active in this order.',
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
                      'Only used to recognize this layer in Payload; it is not shown on the website.',
                  },
                },
                {
                  name: 'image',
                  label: 'Image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  filterOptions: { mimeType: { contains: 'image/' } },
                  admin: {
                    description:
                      'Source image for this collage layer. Its alt text comes from the selected Media item.',
                  },
                },
              ],
            },
            {
              name: 'mobileCycleSeconds',
              label: 'Mobile image timer',
              type: 'number',
              defaultValue: 3,
              min: 2,
              max: 12,
              required: true,
              admin: {
                description:
                  'Seconds before the next collage image becomes the full-color top layer on touch devices.',
                step: 0.5,
              },
            },
          ],
        },
        {
          label: 'Biography',
          description:
            'The bilingual biography and the labels used by the language switcher below the collapsed collage banner.',
          fields: [
            {
              name: 'englishLabel',
              label: 'English switch label',
              type: 'text',
              defaultValue: 'En',
              required: true,
              admin: {
                description: 'Shown on the English language button above the biography.',
                width: '50%',
              },
            },
            {
              name: 'persianLabel',
              label: 'Persian switch label',
              type: 'text',
              defaultValue: 'Fa',
              required: true,
              admin: {
                description: 'Shown on the Persian language button above the biography.',
                width: '50%',
              },
            },
            {
              name: 'biographyEnglish',
              label: 'English biography',
              type: 'richText',
              editor: biographyEditor,
              admin: {
                description:
                  'English biography displayed in the main text column of the About page.',
              },
            },
            {
              name: 'biographyPersian',
              label: 'Persian biography',
              type: 'richText',
              editor: biographyEditor,
              admin: {
                description:
                  'Persian RTL biography displayed when visitors choose the Persian language button.',
              },
            },
          ],
        },
        {
          label: 'Portraits & Downloads',
          description:
            'Portrait gallery content shown beside the biography on desktop and below it on mobile, followed by the two download links.',
          fields: [
            {
              name: 'portraits',
              label: 'Portrait gallery',
              type: 'array',
              maxRows: 4,
              labels: {
                singular: 'Portrait',
                plural: 'Portraits',
              },
              admin: {
                description:
                  'The first row is the initial large portrait. The remaining rows appear as selectable thumbnails underneath it.',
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
                      'Only used to recognize this portrait in Payload; it is not shown on the website.',
                    width: '50%',
                  },
                },
                {
                  name: 'image',
                  label: 'Original portrait image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  filterOptions: { mimeType: { contains: 'image/' } },
                  admin: {
                    description:
                      'Used for the download link and shown in the gallery when no display image is selected.',
                  },
                },
                {
                  name: 'displayImage',
                  label: 'Lightweight display image',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { contains: 'image/' } },
                  admin: {
                    description:
                      'Optional smaller version used for both the large portrait and its thumbnail. Use the same crop as the original.',
                  },
                },
                {
                  name: 'credit',
                  label: 'Portrait caption (photographer and year)',
                  type: 'text',
                  admin: {
                    description:
                      'Caption displayed under the gallery while this portrait is selected, for example “Name · 2025”.',
                    width: '50%',
                  },
                },
                {
                  name: 'allowDownload',
                  label: 'Allow this portrait to be downloaded',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: {
                    description:
                      'When enabled, the public download link points to the original portrait image.',
                  },
                },
              ],
            },
            {
              name: 'portraitsDownloadLabel',
              label: 'Portrait download link text',
              type: 'text',
              defaultValue: 'Download Portraits',
              admin: {
                description: 'Text of the link that downloads the currently selected portrait.',
                width: '50%',
              },
            },
            {
              name: 'biographyDownloadLabel',
              label: 'Biography download link text',
              type: 'text',
              defaultValue: 'Download Bio',
              admin: {
                description: 'Text of the link to the biography PDF selected below.',
                width: '50%',
              },
            },
            {
              name: 'biographyDownload',
              label: 'Biography PDF (optional)',
              type: 'relationship',
              relationTo: 'downloads',
              admin: {
                description:
                  'Upload or select the biography PDF, then save the About Page to publish its download link below the gallery. Uploading the file alone does not save this selection.',
                width: '50%',
              },
            },
          ],
        },
        {
          label: 'Latest Interviews',
          description:
            'Interview cards displayed in the final content section. Drag rows to control their left-to-right desktop and top-to-bottom mobile order.',
          fields: [
            {
              name: 'interviewsHeading',
              label: 'Section heading',
              type: 'text',
              defaultValue: 'Latest Interviews',
              admin: {
                description: 'Heading shown directly above the interview cards.',
              },
            },
            {
              name: 'interviews',
              label: 'Interview cards',
              type: 'array',
              maxRows: 4,
              labels: {
                singular: 'Interview',
                plural: 'Interviews',
              },
              admin: {
                description:
                  'Up to four cards shown in one desktop row and a single mobile column. Images use the purple-and-yellow hover treatment.',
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
                      'Only used to recognize this interview in Payload; it is not shown on the website.',
                  },
                },
                {
                  name: 'image',
                  label: 'Custom thumbnail (optional)',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { contains: 'image/' } },
                  admin: {
                    description:
                      'Optional replacement thumbnail. Leave empty to use the official YouTube thumbnail generated from the YouTube URL below.',
                  },
                },
                {
                  name: 'title',
                  label: 'Title',
                  type: 'text',
                  admin: {
                    description: 'Optional interview title revealed in the card hover panel.',
                  },
                },
                {
                  name: 'text',
                  label: 'Short text',
                  type: 'textarea',
                  admin: {
                    description:
                      'Optional summary revealed under the title in the card hover panel.',
                  },
                },
                {
                  name: 'link',
                  label: 'YouTube URL',
                  type: 'text',
                  validate: isValidLink,
                  admin: {
                    description:
                      'YouTube watch, share, Shorts, or embed URL opened in the dark video overlay when a visitor selects this interview card.',
                  },
                },
                {
                  name: 'newTab',
                  label: 'Open in a new tab',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: {
                    description: 'Open the interview destination in a separate browser tab.',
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
