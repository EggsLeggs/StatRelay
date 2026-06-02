import type { Media } from '@/payload/payload-types'

/** GCS object prefix for integration icons — must match `gcs-storage.ts`. */
export const CONNECTION_ICONS_MEDIA_PREFIX = 'connection-icons'

type MediaResource = Media | string | number | null | undefined

function isGcsMediaEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GCS_BUCKET)
}

function ensurePrefixQuery(path: string, prefix: string): string {
  if (path.includes('prefix=')) return path
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}prefix=${encodeURIComponent(prefix)}`
}

function buildPayloadMediaPath(filename: string, prefix?: string | null): string {
  const path = `/api/media/file/${encodeURIComponent(filename)}`
  const effectivePrefix =
    prefix?.trim() || (isGcsMediaEnabled() ? CONNECTION_ICONS_MEDIA_PREFIX : '')
  return effectivePrefix ? ensurePrefixQuery(path, effectivePrefix) : path
}

/**
 * Resolves a Payload media document to a browser-loadable URL.
 *
 * With GCS + private bucket, icons are served via Payload (`/api/media/file/...?prefix=...`),
 * not direct `storage.googleapis.com` URLs. Stale DB `url` values are ignored when `filename` is present.
 */
export function resolveMediaUrl(resource: MediaResource): string | null {
  if (!resource || typeof resource !== 'object') return null

  const { filename, prefix, url } = resource

  if (url?.startsWith('https://') || url?.startsWith('http://')) {
    if (url.includes('storage.googleapis.com')) return url
    if (filename) return buildPayloadMediaPath(filename, prefix)
    return url
  }

  if (url?.startsWith('/api/media/file/')) {
    if (url.includes('prefix=')) return url
    if (prefix?.trim()) return ensurePrefixQuery(url, prefix.trim())
    if (isGcsMediaEnabled()) return ensurePrefixQuery(url, CONNECTION_ICONS_MEDIA_PREFIX)
    return url
  }

  if (url?.startsWith('/media/') && filename) {
    return buildPayloadMediaPath(filename, prefix)
  }

  if (filename) {
    return buildPayloadMediaPath(filename, prefix)
  }

  return url ?? null
}
