export type Playback = 'stopped' | 'playing' | 'muted'

export type TrackDetails = {
  href: string
  title?: string
}

type Props = TrackDetails & {
  disabled?: boolean
  onToggle?: () => void
  playback?: Playback
  source?: 'music' | 'video'
}

const soundIcons = {
  audible: {
    default: "bg-[url('/icons/sound-small.svg')] lg:bg-[url('/icons/sound.svg')]",
    hover: "bg-[url('/icons/sound-hover-small.svg')] lg:bg-[url('/icons/sound-hover.svg')]",
  },
  silent: {
    default: "bg-[url('/icons/sound-off-small.svg')] lg:bg-[url('/icons/sound-off.svg')]",
    hover: "bg-[url('/icons/sound-off-hover-small.svg')] lg:bg-[url('/icons/sound-off-hover.svg')]",
  },
}

const iconLayer =
  'absolute inset-0 bg-size-[auto_22px] bg-center bg-no-repeat transition-opacity duration-200 motion-reduce:transition-none lg:bg-size-[auto_33px]'

const actionLabels: Record<Playback, string> = {
  stopped: 'Play music',
  playing: 'Mute music',
  muted: 'Unmute music',
}

export function AudioCardControls({
  disabled,
  href,
  onToggle,
  playback,
  source = 'music',
  title,
}: Props) {
  const icon = playback === 'playing' ? soundIcons.audible : soundIcons.silent
  const label = playback
    ? source === 'video'
      ? { stopped: 'Play video sound', playing: 'Mute video', muted: 'Unmute video' }[playback]
      : actionLabels[playback]
    : undefined

  return (
    <div className="flex items-center gap-2">
      {playback && (
        <button
          aria-label={label}
          className="-ml-2 grid cursor-pointer place-items-center text-white disabled:cursor-default lg:-ml-5 [&:is(:hover,:active,:focus-visible)_[data-icon=default]]:opacity-0 [&:is(:hover,:active,:focus-visible)_[data-icon=hover]]:opacity-100"
          disabled={disabled}
          onClick={onToggle}
          type="button"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none relative size-16 shrink-0 lg:size-20"
          >
            <span className={`${iconLayer} ${icon.default}`} data-icon="default" />
            <span className={`${iconLayer} ${icon.hover} opacity-0`} data-icon="hover" />
          </span>
        </button>
      )}
      {title?.trim() && (
        <div className="type-caption min-w-0 text-white">
          <p>Now Playing:</p>
          <a
            className="wrap-break-word underline transition-colors duration-200 [&:is(:hover,:active,:focus-visible)]:text-light-accent motion-reduce:transition-none"
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {title}
          </a>
        </div>
      )}
    </div>
  )
}
