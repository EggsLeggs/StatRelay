import { anyone } from '@/payload/access/anyone'
import { isAdmin } from '@/payload/access/isAdmin'
import { siteContentGlobal } from '@/payload/globals/site-content-global'

export const TermsGlobal = siteContentGlobal({
  slug: 'terms',
  label: 'Terms & Conditions',
  description: 'Terms and conditions shown at /terms. Public read; admin edit only.',
  contentLabel: 'Terms & Conditions',
  read: anyone,
  update: isAdmin,
})
