import { anyone } from '@/payload/access/anyone'
import { isAdmin } from '@/payload/access/isAdmin'
import { siteContentGlobal } from '@/payload/globals/site-content-global'

export const PrivacyPolicyGlobal = siteContentGlobal({
  slug: 'privacyPolicy',
  label: 'Privacy Policy',
  description: 'Privacy policy shown at /privacy. Public read; admin edit only.',
  contentLabel: 'Privacy Policy',
  read: anyone,
  update: isAdmin,
})
