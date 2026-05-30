import type { DocContent } from '@/lib/docs-headings'
import { getRequestUser, getSiteContent, getSiteContentGlobal } from '@/lib/site-content'

export type { DocContent, DocHeading } from '@/lib/docs-headings'
export { buildDocNavSections, extractDocHeadings, getDocNavHeadings } from '@/lib/docs-headings'

export async function getDocsGlobal() {
  const user = await getRequestUser()
  return getSiteContentGlobal('docs', user)
}

export async function getDocsContent(): Promise<DocContent | null> {
  const user = await getRequestUser()
  return getSiteContent('docs', user)
}
