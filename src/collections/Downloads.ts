import type { CollectionConfig } from 'payload'

export const Downloads: CollectionConfig = {
  slug: 'downloads',
  labels: {
    singular: 'Download file',
    plural: 'Download files',
  },
  access: {
    read: () => true,
  },
  admin: {
    description:
      'Files offered as downloads on the website, such as the biography PDF or portrait archive.',
    useAsTitle: 'label',
  },
  fields: [
    {
      name: 'label',
      label: 'Internal name',
      type: 'text',
      required: true,
      admin: {
        description:
          'Only used to recognize the file in Payload. The public link label is managed on the About Page.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Optional internal note. This text is not shown on the website.',
      },
    },
  ],
  upload: {
    crop: false,
    focalPoint: false,
  },
}
