import { LegalContentView } from '@/components/legal/legal-content-view'
import { SiteContentEmptyState } from '@/components/site-content-empty-state'
import { extractDocHeadings } from '@/lib/docs-headings'
import { getSiteContent } from '@/lib/site-content'

export const metadata = {
  title: 'Privacy Policy | StatRelay',
}

export default async function PrivacyPage() {
  const content = await getSiteContent('privacyPolicy')

  if (!content) {
    return (
      <SiteContentEmptyState title="Privacy Policy" adminPath="Globals → Privacy Policy" />
    )
  }

  const headings = extractDocHeadings(content)

  return <LegalContentView title="Privacy Policy" content={content} headings={headings} />
}
