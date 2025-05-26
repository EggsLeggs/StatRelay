import type { AccessArgs } from 'payload'

import type { User } from '@/payload/payload-types'
import { env } from '@/env'

type isAdmin = (args: AccessArgs<User>) => boolean

export const admin: isAdmin = ({ req: { user } }) => {
  if (user && user.sub === env.PAYLOAD_ADMIN_DISCORD_ID) return true
  return false
}
