import { LegalContentView } from '@/components/legal/legal-content-view'
import { SiteContentEmptyState } from '@/components/site-content-empty-state'
import { extractDocHeadings } from '@/lib/docs-headings'
import { getSiteContent } from '@/lib/site-content'

export const metadata = {
  title: 'Terms & Conditions | StatRelay',
}

export default async function TermsPage() {
  const content = await getSiteContent('terms')

  if (!content) {
    return (
      <SiteContentEmptyState
        title="Terms & Conditions"
        adminPath="Globals → Terms & Conditions"
      />
    )
  }

  const headings = extractDocHeadings(content)

  return (
    <LegalContentView title="Terms & Conditions" content={content} headings={headings} />
  )
}
