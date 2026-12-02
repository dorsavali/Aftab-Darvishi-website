import type { PlatformProxy } from 'wrangler'

export const dynamic = 'force-dynamic'

let platformPromise: Promise<PlatformProxy<CloudflareEnv>> | undefined

async function getBucket() {
  if (process.env.NODE_ENV !== 'development') return null

  const wrangler = (await import(
    /* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`
  )) as typeof import('wrangler')
  platformPromise ??= wrangler.getPlatformProxy<CloudflareEnv>()
  return (await platformPromise).env.R2
}

function parseRange(value: string | null, fileSize: number) {
  if (!value) return null

  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim())
  if (!match || (!match[1] && !match[2])) return false

  let start: number
  let end: number

  if (!match[1]) {
    const suffixLength = Number(match[2])
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return false
    start = Math.max(0, fileSize - suffixLength)
    end = fileSize - 1
  } else {
    start = Number(match[1])
    end = match[2] ? Number(match[2]) : fileSize - 1
  }

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= fileSize ||
    end < start
  ) {
    return false
  }

  return { end: Math.min(end, fileSize - 1), start }
}

function sliceStream(body: ReadableStream, start: number, length: number) {
  const reader = body.getReader()
  let sourceOffset = 0
  let remaining = length

  return new ReadableStream<Uint8Array>({
    async cancel(reason) {
      await reader.cancel(reason)
    },
    async pull(controller) {
      while (remaining > 0) {
        const { done, value } = await reader.read()
        if (done) {
          controller.error(new Error('Media stream ended before the requested range.'))
          return
        }

        const chunk = value instanceof Uint8Array ? value : new Uint8Array(value)
        const chunkStart = sourceOffset
        sourceOffset += chunk.byteLength
        if (sourceOffset <= start) continue

        const from = Math.max(0, start - chunkStart)
        const take = Math.min(chunk.byteLength - from, remaining)
        if (take <= 0) continue

        controller.enqueue(chunk.subarray(from, from + take))
        remaining -= take

        if (remaining === 0) {
          await reader.cancel()
          controller.close()
        }
        return
      }
    },
  })
}

async function serveMedia(request: Request, filename: string, headOnly = false) {
  const bucket = await getBucket()
  if (!bucket || filename.includes('/') || filename.includes('\\')) {
    return new Response(null, { status: 404 })
  }

  const metadata = await bucket.head(filename)
  if (!metadata) return new Response(null, { status: 404 })

  const range = parseRange(request.headers.get('range'), metadata.size)
  if (range === false) {
    return new Response(null, {
      headers: { 'Content-Range': `bytes */${metadata.size}` },
      status: 416,
    })
  }

  const start = range?.start ?? 0
  const end = range?.end ?? metadata.size - 1
  const length = end - start + 1
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Content-Length': String(length),
    ETag: metadata.httpEtag,
  })
  if (metadata.httpMetadata?.contentType) {
    headers.set('Content-Type', metadata.httpMetadata.contentType)
  }
  if (range) headers.set('Content-Range', `bytes ${start}-${end}/${metadata.size}`)

  if (headOnly) return new Response(null, { headers, status: range ? 206 : 200 })

  const object = await bucket.get(filename)
  if (!object?.body) return new Response(null, { status: 404 })

  return new Response(range ? sliceStream(object.body, start, length) : object.body, {
    headers,
    status: range ? 206 : 200,
  })
}

export async function GET(request: Request, context: RouteContext<'/api/dev-media/[filename]'>) {
  const { filename } = await context.params
  return serveMedia(request, filename)
}

export async function HEAD(request: Request, context: RouteContext<'/api/dev-media/[filename]'>) {
  const { filename } = await context.params
  return serveMedia(request, filename, true)
}
