import { headers as getHeaders } from 'next/headers'

import type { DocContent } from '@/lib/docs-headings'
import { normalizeDocContent } from '@/lib/normalize-doc-content'
import { withPayloadRetry } from '@/lib/payload'
import type { User } from '@/payload/payload-types'

export type SiteContentGlobalSlug = 'docs' | 'terms' | 'privacyPolicy'

export async function getRequestUser(): Promise<User | null> {
  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })
    return user ?? null
  })
}

export async function getSiteContentGlobal(
  slug: SiteContentGlobalSlug,
  user?: User | null,
) {
  return withPayloadRetry(async (payload) => {
    let resolvedUser = user
    if (resolvedUser === undefined) {
      const headers = await getHeaders()
      const { user: authUser } = await payload.auth({ headers })
      resolvedUser = authUser ?? null
    }

    return payload.findGlobal({
      slug,
      depth: 0,
      overrideAccess: false,
      user: resolvedUser ?? undefined,
    })
  })
}

export async function getSiteContent(
  slug: SiteContentGlobalSlug,
  user?: User | null,
): Promise<DocContent | null> {
  const global = await getSiteContentGlobal(slug, user)
  return normalizeDocContent(global.content)
}
