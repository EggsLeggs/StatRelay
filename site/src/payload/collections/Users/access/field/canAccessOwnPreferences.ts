import type { FieldAccess } from 'payload'

import { isAdminUser } from '@/payload/access/isAdmin'
import type { User } from '@/payload/payload-types'

const canAccessOwnPreferences: FieldAccess<User, User> = ({ req: { user }, doc, id }) => {
  if (isAdminUser(user)) {
    return true
  }

  if (!user?.id) {
    return false
  }

  const docId = doc?.id ?? id
  return docId === user.id
}

export default canAccessOwnPreferences
