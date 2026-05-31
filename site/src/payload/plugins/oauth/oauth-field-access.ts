import type { FieldAccess } from 'payload'

import { isAdminUser } from '@/payload/access/isAdmin'
import type { User } from '@/payload/payload-types'

export const canAccessOwnOAuthField: FieldAccess<User, User> = ({ req: { user }, doc, id }) => {
  if (!user) return false
  if (isAdminUser(user)) return true
  const docId = doc?.id ?? id
  return docId === user.id
}
