import type { GlobalConfig, Validate } from 'payload'

const defaultScoreSubject = 'Score request: [Title]'
const defaultScoreBody = 'Hello,\n\nI would like to request the score for [Title]\n\nRegards,'

const workCategories = [
  { label: 'Orchestra', value: 'orchestra' },
  { label: 'Ensemble', value: 'ensemble' },
  { label: 'Stage & Screen', value: 'stage-screen' },
]

function normalizeWorkCategory(value: unknown) {
  return value === 'opera-dance-theatre' || value === 'film' ? 'stage-screen' : value
}

function isValidUrl(value: string | null | undefined) {
  if (!value?.trim()) return true

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) || 'Enter a valid HTTP or HTTPS URL.'
  } catch {
    return 'Enter a valid HTTP or HTTPS URL.'
  }
}

function isValidEmail(value: string | null | undefined) {
  if (!value?.trim()) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Enter a valid email address.'
}

const validatePublisherUrl: Validate = (value, { siblingData }) => {
  if (siblingData?.method !== 'publisher') return true
  return typeof value === 'string' && value.trim()
    ? isValidUrl(value)
    : 'Publisher URL is required.'
}

const validateRecipientEmail: Validate = (value, { siblingData }) => {
  if (siblingData?.method !== 'email') return true
  return typeof value === 'string' && value.trim()
    ? isValidEmail(value)
    : 'Recipient email is required.'
}

const validateExternalUrl: Validate = (value, { siblingData }) => {
  if (
    (typeof value !== 'string' || !value.trim()) &&
    typeof siblingData?.buttonName === 'string' &&
    siblingData.buttonName.trim()
  ) {
    return 'URL is required when a button name is provided.'
  }
  return isValidUrl(typeof value === 'string' ? value : undefined)
}

const validateExternalButtonName: Validate = (value, { siblingData }) =>
  typeof siblingData?.url !== 'string' ||
  !siblingData.url.trim() ||
  (typeof value === 'string' && Boolean(value.trim())) ||
  'Button name is required when a URL is provided.'

const validateRecordingUrl: Validate = (value, { siblingData }) => {
  const provider = siblingData?.linkedRecordingProvider
  if (!['soundcloud', 'spotify'].includes(provider)) return true
  if (typeof value !== 'string' || !value.trim()) return 'Recording URL is required.'

  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    if (provider === 'soundcloud') {
      return (
        host === 'soundcloud.com' || host.endsWith('.soundcloud.com') || 'Use a SoundCloud URL.'
      )
    }
    return host === 'open.spotify.com' || 'Use an open.spotify.com URL.'
  } catch {
    return `Enter a valid ${provider === 'soundcloud' ? 'SoundCloud' : 'Spotify'} URL.`
  }
}

const validateVideoUrl: Validate = (value, { siblingData }) => {
  const source = siblingData?.source
  if (!['youtube', 'vimeo'].includes(source)) return true
  if (typeof value !== 'string' || !value.trim()) return 'Video URL is required.'

  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    if (source === 'youtube') {
      return (
        host === 'youtube.com' ||
        host.endsWith('.youtube.com') ||
        host === 'youtu.be' ||
        'Use a YouTube URL.'
      )
    }
    return host === 'vimeo.com' || host.endsWith('.vimeo.com') || 'Use a Vimeo URL.'
  } catch {
    return `Enter a valid ${source === 'youtube' ? 'YouTube' : 'Vimeo'} URL.`
  }
}

const validateVideoFile: Validate = (value, { siblingData }) =>
  siblingData?.source !== 'upload' || Boolean(value) || 'Upload or select a video file.'

type WorkRow = {
  workId?: string | null
}

const validateUniqueWorkIds: Validate<WorkRow[]> = (rows) => {
  if (!rows?.length) return true

  const seen = new Set<string>()
  for (const row of rows) {
    const workId = row.workId?.trim()
    if (!workId) continue
    if (seen.has(workId)) return `Work ID “${workId}” is used more than once.`
    seen.add(workId)
  }

  return true
}

export const Works: GlobalConfig = {
  slug: 'works',
  label: 'Works Page',
  access: {
    read: () => true,
  },
  admin: {
    description:
      'All compositions and the content used by the public Works page. Drag the rows to control their fallback order.',
  },
  fields: [
    {
      name: 'works',
      label: 'Works',
      type: 'array',
      validate: validateUniqueWorkIds,
      labels: {
        singular: 'Work',
        plural: 'Works',
      },
      admin: {
        components: {
          RowLabel: '@/components/admin/WorkRowLabel#WorkRowLabel',
        },
        description:
          'Add works and drag them into the desired fallback order. The public page normally sorts visible works newest first; Display order can override it.',
        initCollapsed: true,
        isSortable: true,
      },
      fields: [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'Work',
              description:
                'The fields used in the Works list, filters, hover preview, and detail panel.',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'workId',
                      label: 'Work ID',
                      type: 'text',
                      required: true,
                      maxLength: 120,
                      admin: {
                        description: 'Unique lowercase slug, for example “and-the-world-stopped”.',
                        width: '50%',
                      },
                      validate: (value: string | null | undefined) =>
                        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value || '') ||
                        'Use lowercase letters, numbers, and single hyphens only.',
                    },
                    {
                      name: 'title',
                      type: 'text',
                      required: true,
                      maxLength: 120,
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'year',
                      type: 'number',
                      required: true,
                      min: 1000,
                      max: 9999,
                      admin: {
                        description: 'Four-digit year of the work.',
                        step: 1,
                        width: '25%',
                      },
                    },
                    {
                      name: 'revisedYear',
                      label: 'Revised year',
                      type: 'number',
                      min: 1000,
                      max: 9999,
                      admin: {
                        description: 'Optional four-digit revision year.',
                        step: 1,
                        width: '25%',
                      },
                    },
                    {
                      name: 'category',
                      type: 'select',
                      required: true,
                      options: workCategories,
                      hooks: {
                        afterRead: [({ value }) => normalizeWorkCategory(value)],
                        beforeValidate: [({ value }) => normalizeWorkCategory(value)],
                      },
                      admin: { width: '25%' },
                    },
                    {
                      name: 'duration',
                      type: 'text',
                      admin: {
                        description: 'Display value, for example 15′ or 6′40″.',
                        width: '25%',
                      },
                    },
                  ],
                },
                {
                  name: 'coverImage',
                  label: 'Cover / hover image',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { contains: 'image/' } },
                  admin: {
                    description:
                      'Optional image shown as the row hover preview and the main image in the work panel. Alt text comes from Media.',
                  },
                },
                {
                  type: 'collapsible',
                  label: 'Program note / additional text',
                  fields: [
                    {
                      name: 'programNoteTitle',
                      label: 'Section title',
                      type: 'text',
                      defaultValue: 'Program note',
                      admin: {
                        description: 'Editable title for this work’s optional text section.',
                      },
                    },
                    {
                      name: 'programNote',
                      label: 'Text',
                      type: 'textarea',
                      admin: {
                        rows: 8,
                        description:
                          'Optional plain text displayed immediately after the cover and before the work metadata. Leave empty to hide the section.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'instrumentation',
                      type: 'textarea',
                      admin: { rows: 5, width: '50%' },
                    },
                    {
                      name: 'performers',
                      label: 'Performer(s)',
                      type: 'textarea',
                      admin: { rows: 5, width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'commissioner',
                      type: 'text',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'publisher',
                      type: 'text',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'premiereDate',
                      label: 'Premiere date',
                      type: 'date',
                      admin: {
                        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM, yyyy' },
                        width: '50%',
                      },
                    },
                    {
                      name: 'premiereVenue',
                      label: 'Premiere venue',
                      type: 'text',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              label: 'Actions & links',
              description:
                'Request Score, Listen, and the optional external action in the work panel.',
              fields: [
                {
                  name: 'requestScore',
                  label: 'Request Score',
                  type: 'group',
                  admin: {
                    description:
                      'Choose whether Request Score opens a publisher page or a pre-filled email composer. Leave the method empty to hide the action.',
                  },
                  fields: [
                    {
                      name: 'method',
                      type: 'select',
                      options: [
                        { label: 'External link', value: 'publisher' },
                        { label: 'Pre-filled email (mailto)', value: 'email' },
                      ],
                    },
                    {
                      name: 'label',
                      label: 'Button text',
                      type: 'text',
                      defaultValue: 'Request Score',
                      admin: {
                        condition: (_data, siblingData) =>
                          ['publisher', 'email'].includes(siblingData?.method),
                        description:
                          'The action name shown on the website, for either method. Leave blank to hide the action.',
                      },
                    },
                    {
                      name: 'publisherUrl',
                      label: 'External URL',
                      type: 'text',
                      admin: {
                        condition: (_data, siblingData) => siblingData?.method === 'publisher',
                        description: 'The external page opened by Request Score.',
                      },
                      validate: validatePublisherUrl,
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'emailTo',
                          label: 'Recipient email',
                          type: 'email',
                          admin: {
                            condition: (_data, siblingData) => siblingData?.method === 'email',
                            width: '50%',
                          },
                          validate: validateRecipientEmail,
                        },
                        {
                          name: 'emailSubject',
                          label: 'Email subject',
                          type: 'text',
                          defaultValue: () => defaultScoreSubject,
                          hooks: {
                            afterRead: [
                              ({ value }) => (value?.trim() ? value : defaultScoreSubject),
                            ],
                          },
                          admin: {
                            condition: (_data, siblingData) => siblingData?.method === 'email',
                            description:
                              'Optional. Use [Title] to insert the work title. Defaults to Score request: [Title].',
                            width: '50%',
                          },
                        },
                      ],
                    },
                    {
                      name: 'emailBody',
                      label: 'Email body',
                      type: 'textarea',
                      defaultValue: () => defaultScoreBody,
                      hooks: {
                        afterRead: [({ value }) => (value?.trim() ? value : defaultScoreBody)],
                      },
                      admin: {
                        condition: (_data, siblingData) => siblingData?.method === 'email',
                        description:
                          'Use [Title] to insert the work title automatically. When blank, the message is: Hello, / I would like to request the score for [Title] / Regards, (with blank lines between paragraphs).',
                        rows: 6,
                      },
                    },
                  ],
                },
                {
                  name: 'linkedRecordingProvider',
                  label: 'Listen source',
                  type: 'select',
                  options: [
                    { label: 'SoundCloud', value: 'soundcloud' },
                    { label: 'Spotify', value: 'spotify' },
                  ],
                  admin: {
                    description:
                      'Choose the embedded player used by the Listen overlay. Leave empty to hide Listen.',
                  },
                },
                {
                  name: 'linkedRecording',
                  label: 'Recording URL',
                  type: 'text',
                  admin: {
                    condition: (_data, siblingData) =>
                      siblingData?.linkedRecordingProvider === 'soundcloud' ||
                      siblingData?.linkedRecordingProvider === 'spotify',
                    description:
                      'The public SoundCloud or Spotify URL opened inside the Listen overlay.',
                  },
                  validate: validateRecordingUrl,
                },
                {
                  name: 'externalLink',
                  label: 'External link',
                  type: 'group',
                  admin: {
                    description: 'Optional extra action shown in the work panel.',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'url',
                          label: 'URL',
                          type: 'text',
                          admin: { width: '50%' },
                          validate: validateExternalUrl,
                        },
                        {
                          name: 'buttonName',
                          label: 'Button name',
                          type: 'text',
                          admin: { width: '50%' },
                          validate: validateExternalButtonName,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              label: 'Videos',
              description:
                'Up to two videos shown in the work panel. Selecting a video opens it in an accessible modal.',
              fields: [
                {
                  name: 'featuredVideos',
                  label: 'Featured videos',
                  type: 'array',
                  maxRows: 2,
                  labels: {
                    singular: 'Video',
                    plural: 'Videos',
                  },
                  admin: {
                    description:
                      'Add YouTube or Vimeo links, or upload a video file. Drag rows to set their display order.',
                    initCollapsed: true,
                    isSortable: true,
                  },
                  fields: [
                    {
                      name: 'source',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'Vimeo', value: 'vimeo' },
                        { label: 'Uploaded file', value: 'upload' },
                      ],
                    },
                    {
                      name: 'url',
                      label: 'Video URL',
                      type: 'text',
                      admin: {
                        condition: (_data, siblingData) =>
                          siblingData?.source === 'youtube' || siblingData?.source === 'vimeo',
                      },
                      validate: validateVideoUrl,
                    },
                    {
                      name: 'file',
                      label: 'Video file',
                      type: 'upload',
                      relationTo: 'media',
                      filterOptions: { mimeType: { contains: 'video/' } },
                      admin: {
                        condition: (_data, siblingData) => siblingData?.source === 'upload',
                      },
                      validate: validateVideoFile,
                    },
                    {
                      name: 'thumbnail',
                      label: 'Thumbnail',
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      filterOptions: { mimeType: { contains: 'image/' } },
                      admin: {
                        description:
                          'Required full-colour thumbnail displayed in the work panel. A 16:9 image is recommended.',
                      },
                    },
                  ],
                },
              ],
            },
            {
              label: 'Publishing',
              description: 'Visibility and optional manual ordering for the public Works page.',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'displayOrder',
                      label: 'Display order',
                      type: 'number',
                      min: 0,
                      admin: {
                        description:
                          'Optional manual priority. Lower numbers appear first; works without a value remain newest first.',
                        step: 1,
                        width: '50%',
                      },
                    },
                    {
                      name: 'visible',
                      type: 'checkbox',
                      defaultValue: true,
                      admin: {
                        description: 'Show this work on the public Works page.',
                        width: '50%',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
