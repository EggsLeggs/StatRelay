import type { Media } from '@/payload/payload-types'

/** GCS object prefix for integration icons — must match `gcs-storage.ts`. */
export const CONNECTION_ICONS_MEDIA_PREFIX = 'connection-icons'

function ensurePrefixQuery(path: string, prefix: string): string {
  if (path.includes('prefix=')) return path
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}prefix=${encodeURIComponent(prefix)}`
}

function buildPayloadMediaPath(filename: string, prefix?: string | null): string {
  const path = `/api/media/file/${encodeURIComponent(filename)}`
  const effectivePrefix = prefix?.trim()
  return effectivePrefix ? ensurePrefixQuery(path, effectivePrefix) : path
}

/**
 * Resolves a Payload media document to a browser-loadable URL.
 *
 * With GCS, icons are proxied through Payload (`/api/media/file/...?prefix=...`); the bucket
 * is server-only. Append `prefix` only when present on the media doc (set by the GCS plugin).
 */
/** Populated Payload `media` document only (unpopulated relation IDs are handled by `<Media>`). */
export function resolveMediaUrl(resource: Media | null | undefined): string | null {
  if (!resource) return null

  const { filename, prefix, url } = resource

  if (url?.startsWith('https://') || url?.startsWith('http://')) {
    if (url.includes('storage.googleapis.com')) return url
    if (filename) return buildPayloadMediaPath(filename, prefix)
    return url
  }

  if (url?.startsWith('/api/media/file/')) {
    if (url.includes('prefix=')) return url
    if (prefix?.trim()) return ensurePrefixQuery(url, prefix.trim())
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
