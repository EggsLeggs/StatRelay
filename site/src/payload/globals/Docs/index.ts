import { authenticated } from '@/payload/access/authenticated'
import { isAdmin } from '@/payload/access/isAdmin'
import { siteContentGlobal } from '@/payload/globals/site-content-global'

export const DocsGlobal = siteContentGlobal({
  slug: 'docs',
  label: 'Docs',
  description: 'Documentation shown at /dashboard/docs. Authenticated users only.',
  contentLabel: 'Documentation',
  read: authenticated,
  update: isAdmin,
})
