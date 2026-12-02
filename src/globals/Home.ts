import type { GlobalConfig } from 'payload'

import { isSoundCloudTrack, parseTrackUrl } from '@/lib/track-url'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Home',
  fields: [
    {
      name: 'video',
      label: 'Video',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { in: ['video/mp4', 'video/webm'] } },
      admin: {
        description: 'Upload an MP4 or WebM, or select a video from Media for the Home background.',
      },
    },
    {
      name: 'videoUrl',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'audioTrack',
      label: 'Audio file',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'audio/' } },
      admin: { description: 'Upload an audio file or select a track from Media to play on Home.' },
    },
    {
      name: 'soundCloudUrl',
      label: 'SoundCloud URL',
      type: 'text',
      admin: {
        description: 'Paste the full SoundCloud track URL to use it instead of the audio file.',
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
          'Optional destination for the track title. Leave blank to open the SoundCloud track or audio file.',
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
      label: 'Show music on Home',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Show the music card and enable audio playback on Home.' },
    },
    {
      name: 'audioAutoplay',
      label: 'Play on entry',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Try to start the track when Home opens. Visitors can use the sound button if their browser blocks autoplay.',
      },
    },
  ],
}
