import type { Access } from 'payload'

import { isAdminUser } from '@/payload/access/isAdmin'
import type { User } from '@/payload/payload-types'

/** Restricts access to the authenticated user's own document, or admins. */
export const isSelfOrAdmin: Access<User> = ({ req: { user } }) => {
  if (isAdminUser(user)) return true
  if (!user) return false
  return { id: { equals: user.id } }
}
