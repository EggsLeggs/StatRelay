import type { CollectionAfterLogoutHook } from 'payload'

import { revokeDiscordToken } from '@/payload/lib/revoke-discord-token'

export const revokeDiscordTokensOnLogout: CollectionAfterLogoutHook = async ({ req }) => {
  if (!req.user?.id) {
    return
  }

  const user = await req.payload.findByID({
    collection: 'users',
    id: req.user.id,
    showHiddenFields: true,
    overrideAccess: true,
  })

  const token = user.access_token || user.refresh_token
  if (!token) {
    return
  }

  try {
    await revokeDiscordToken(token)
  } catch (error) {
    req.payload.logger.error(error)
  }

  await req.payload.update({
    collection: 'users',
    id: req.user.id,
    data: {
      access_token: null,
      refresh_token: null,
      access_token_expiry_date: null,
    },
    overrideAccess: true,
  })
}
