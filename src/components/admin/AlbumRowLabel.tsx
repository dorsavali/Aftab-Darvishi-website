'use client'

import { useRowLabel } from '@payloadcms/ui'

type AlbumRow = {
  title?: string | null
  year?: number | null
}

export function AlbumRowLabel() {
  const { data, rowNumber } = useRowLabel<AlbumRow>()
  const title = data?.title?.trim() || `Album ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`

  return (
    <span>
      {title}
      {data?.year ? ` (${data.year})` : ''}
    </span>
  )
}
