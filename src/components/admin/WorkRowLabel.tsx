'use client'

import { useRowLabel } from '@payloadcms/ui'

type WorkRow = {
  title?: string | null
  workId?: string | null
  year?: number | null
}

export function WorkRowLabel() {
  const { data, rowNumber } = useRowLabel<WorkRow>()
  const fallback = `Work ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`
  const title = data?.title?.trim() || data?.workId?.trim() || fallback

  return (
    <span>
      {title}
      {data?.year ? ` (${data.year})` : ''}
    </span>
  )
}
