import type { FieldAccess } from 'payload'

import { isAdminUser } from '@/payload/access/isAdmin'
import type { ConnectionRequest, User } from '@/payload/payload-types'

const canReadCreatedBy: FieldAccess<ConnectionRequest, User> = ({ req: { user }, doc }) => {
  if (isAdminUser(user)) {
    return true
  }

  if (!user?.id || !doc?.createdBy) {
    return false
  }

  const createdById =
    typeof doc.createdBy === 'string' ? doc.createdBy : doc.createdBy.id

  return createdById === user.id
}

export default canReadCreatedBy
