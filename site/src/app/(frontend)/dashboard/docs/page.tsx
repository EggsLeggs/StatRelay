import { SiteContentEmptyState } from '@/components/site-content-empty-state'
import { SiteContentView } from '@/components/site-content-view'
import { extractDocHeadings } from '@/lib/docs-headings'
import { getRequestUser, getSiteContent } from '@/lib/site-content'

export default async function DocsPage() {
  const user = await getRequestUser()
  const content = await getSiteContent('docs', user)

  if (!content) {
    return <SiteContentEmptyState title="Docs" adminPath="Globals → Docs" />
  }

  const headings = extractDocHeadings(content)

  return <SiteContentView title="Docs" content={content} headings={headings} />
}
