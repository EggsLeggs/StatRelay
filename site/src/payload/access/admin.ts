import type { AccessArgs } from 'payload'

import type { User } from '@/payload/payload-types'
import { serverEnv } from '@/env.server'

type isAdmin = (args: AccessArgs<User>) => boolean

export const admin: isAdmin = ({ req: { user } }) => {
  if (user && user.sub === serverEnv.PAYLOAD_ADMIN_DISCORD_ID) return true
  return false
}
