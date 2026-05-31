import type { DocContent } from '@/lib/docs-headings'

export function normalizeDocContent(raw: unknown): DocContent | null {
  if (!raw) return null

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as DocContent
      return parsed?.root ? parsed : null
    } catch {
      return null
    }
  }

  if (typeof raw === 'object' && raw !== null && 'root' in raw) {
    const content = raw as NonNullable<DocContent>
    return content.root ? content : null
  }

  return null
}
