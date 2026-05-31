import type { Access } from 'payload'

import { env } from '@/env'
import type { User } from '@/payload/payload-types'

function getAdminDiscordIds(): string[] {
  return (
    env.PAYLOAD_ADMIN_DISCORD_IDS?.split(',')
      .map((s) => s.trim())
      .filter(Boolean) ?? []
  )
}

/** Who may access the Payload admin panel — also grants admin ops on connection requests. */
export function canAccessAdminPanel(user: User | null | undefined): boolean {
  if (!user?.sub) return false
  const ids = getAdminDiscordIds()
  return ids.includes(user.sub)
}

export const isAdmin: Access<User> = ({ req: { user } }) => canAccessAdminPanel(user)

export function isAdminUser(user: User | null | undefined): boolean {
  return canAccessAdminPanel(user)
}
