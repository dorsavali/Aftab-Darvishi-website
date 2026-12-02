export function parseTrackUrl(value: string) {
  try {
    const url = new URL(value)

    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

export function isSoundCloudTrack(url: URL) {
  return (
    ['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com'].includes(url.hostname) &&
    !url.port &&
    url.pathname.split('/').filter(Boolean).length >= 2
  )
}

export function isDirectAudioUrl(url: URL) {
  return /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(url.pathname)
}
