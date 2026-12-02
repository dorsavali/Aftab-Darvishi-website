import { getPayload } from 'payload'

import { AudioCardControls } from '@/components/home/AudioCardControls'
import { HeroVideo } from '@/components/home/HeroVideo'
import { HomeAudio } from '@/components/home/HomeAudio'
import { HomeSoundCloud } from '@/components/home/HomeSoundCloud'
import { ScrollCue } from '@/components/home/ScrollCue'
import { PageContainer } from '@/components/layout/PageContainer'
import { SiteMenu } from '@/components/layout/SiteMenu'
import { isDirectAudioUrl, isSoundCloudTrack, parseTrackUrl } from '@/lib/track-url'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const home = await payload.findGlobal({
    slug: 'home',
    depth: 1,
    select: {
      video: true,
      audioTrack: true,
      soundCloudUrl: true,
      trackLink: true,
      audioTitle: true,
      showAudioCard: true,
      audioAutoplay: true,
    },
  })
  const { video, audioTrack } = home
  const videoUrl = typeof video === 'object' ? video?.url : undefined
  const uploadedAudio = typeof audioTrack === 'object' ? audioTrack?.url : undefined
  const trackLink = home.trackLink ? parseTrackUrl(home.trackLink) : null
  const configuredSoundCloud = home.soundCloudUrl ? parseTrackUrl(home.soundCloudUrl) : null
  const linkedSoundCloud =
    !uploadedAudio && trackLink && isSoundCloudTrack(trackLink) ? trackLink : null
  const soundCloud =
    configuredSoundCloud && isSoundCloudTrack(configuredSoundCloud)
      ? configuredSoundCloud
      : linkedSoundCloud
  const audioUrl =
    uploadedAudio || (trackLink && isDirectAudioUrl(trackLink) ? trackLink.href : undefined)
  const href = trackLink?.href || soundCloud?.href || audioUrl
  const autoplay = home.audioAutoplay ?? true
  const track = { href, title: home.audioTitle?.trim() }

  return (
    <PageContainer className="relative isolate min-h-dvh overflow-hidden bg-black pt-6 text-white lg:pt-8">
      {videoUrl && <HeroVideo src={videoUrl} />}
      <header className="flex items-center justify-between gap-4">
        <h1
          className={`type-site-title uppercase ${videoUrl ? 'text-neutral-400/65 mix-blend-luminosity motion-reduce:text-white motion-reduce:mix-blend-normal' : 'text-white'}`}
        >
          Aftab Darvishi
        </h1>
        <SiteMenu overVideo={Boolean(videoUrl)} />
      </header>
      {home.showAudioCard !== false && href && (
        <div className="absolute inset-x-0 bottom-[13%] px-page-mobile lg:bottom-[17%] lg:px-page-desktop">
          {soundCloud ? (
            <HomeSoundCloud
              {...track}
              autoplay={autoplay}
              key={soundCloud.href}
              src={soundCloud.href}
            />
          ) : audioUrl ? (
            <HomeAudio {...track} autoplay={autoplay} key={audioUrl} src={audioUrl} />
          ) : (
            <AudioCardControls {...track} />
          )}
        </div>
      )}
      <ScrollCue />
    </PageContainer>
  )
}
