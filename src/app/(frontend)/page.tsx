import { getPayload } from 'payload'

import { AudioCardControls } from '@/components/home/AudioCardControls'
import { HeroVideo } from '@/components/home/HeroVideo'
import { HomeAudio } from '@/components/home/HomeAudio'
import { HomeCards } from '@/components/home/HomeCards'
import { HomeHeader } from '@/components/home/HomeHeader'
import { HomeSoundCloud } from '@/components/home/HomeSoundCloud'
import { HomeVideoAudio } from '@/components/home/HomeVideoAudio'
import { ScrollCue } from '@/components/home/ScrollCue'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { isDirectAudioUrl, isSoundCloudTrack, parseTrackUrl } from '@/lib/track-url'
import config from '@/payload.config'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  '',
  'Discover the music of composer Aftab Darvishi. Explore her works, recordings, upcoming concerts, latest news and interviews.',
  '/',
)

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const home = await payload.findGlobal({
    slug: 'home',
    depth: 1,
    select: {
      video: true,
      audioTrack: true,
      audioSource: true,
      soundCloudUrl: true,
      trackLink: true,
      audioTitle: true,
      showAudioCard: true,
      audioAutoplay: true,
      cards: true,
    },
  })
  const { video, audioTrack } = home
  const videoSound = home.audioSource === 'video'
  const uploadedVideoUrl = typeof video === 'object' ? video?.url : undefined
  const videoUrl =
    process.env.NODE_ENV === 'development' && typeof video === 'object' && video?.filename
      ? `/api/dev-media/${encodeURIComponent(video.filename)}`
      : uploadedVideoUrl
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
  const cards = home.cards || []

  return (
    <main className="relative bg-black">
      <HomeHeader startsOverVideo={Boolean(videoUrl)} />
      <div className="relative">
        <section
          className="sticky top-0 isolate h-dvh overflow-hidden bg-black text-white"
          data-home-hero
        >
          {videoUrl &&
            (videoSound ? (
              <HomeVideoAudio
                href={trackLink?.href || videoUrl}
                key={videoUrl}
                showControls={home.showAudioCard !== false}
                src={videoUrl}
                title={track.title}
              />
            ) : (
              <HeroVideo src={videoUrl} />
            ))}
          {!videoSound && home.showAudioCard !== false && href && (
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
        </section>
        <HomeCards cards={cards} />
      </div>
      <SiteFooter />
    </main>
  )
}
