import type { GlobalConfig } from 'payload'
import { newsSummary } from '@/lib/news-summary'
import type { News as NewsData } from '@/payload-types'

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

export const News: GlobalConfig = {
  slug: 'news',
  label: 'News Page',
  access: { read: () => true },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.press) {
          data.press = data.press.map((item: NonNullable<NewsData['press']>[number]) => ({
            ...item,
            summary: newsSummary(item.body),
          }))
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'concertsHeading', type: 'text', defaultValue: 'Concerts', required: true },
    { name: 'pressHeading', type: 'text', defaultValue: 'Press & Interviews', required: true },
    {
      name: 'concerts',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
        { name: 'title', type: 'text', required: true },
        { name: 'performers', type: 'textarea' },
        { name: 'venue', type: 'text' },
        {
          name: 'ticket',
          type: 'group',
          fields: [
            {
              name: 'label',
              label: 'Button text',
              type: 'text',
              admin: {
                description:
                  'For example Buy Tickets, Event details, or Programme. Each concert has its own button text.',
              },
            },
            { name: 'url', label: 'External link', type: 'text', validate: externalUrl },
          ],
          validate: (value: unknown) => {
            const ticket = value as { label?: string; url?: string } | undefined
            if (Boolean(ticket?.label?.trim()) !== Boolean(ticket?.url?.trim()))
              return 'Fill both button text and external link, or leave both empty.'
            return true
          },
        },
      ],
    },
    {
      name: 'press',
      label: 'Press & Interviews',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'summary', type: 'textarea', admin: { hidden: true } },
        {
          name: 'body',
          label: 'Full text',
          type: 'textarea',
          required: true,
          admin: {
            description:
              'The closed card automatically shows up to 150 characters of this text, followed by an ellipsis when there is more. Opening the card shows the full text.',
          },
        },
        {
          name: 'link',
          label: 'Link at the end of the full text',
          type: 'group',
          admin: { description: 'Optional. Shown only when this news item is open.' },
          fields: [
            { name: 'label', label: 'Link label', type: 'text' },
            { name: 'url', label: 'URL', type: 'text', validate: externalUrl },
          ],
          validate: (value: unknown) => {
            const link = value as { label?: string; url?: string } | undefined
            if (Boolean(link?.label?.trim()) !== Boolean(link?.url?.trim()))
              return 'Fill both link label and URL, or leave both empty.'
            return true
          },
        },
      ],
    },
  ],
}
