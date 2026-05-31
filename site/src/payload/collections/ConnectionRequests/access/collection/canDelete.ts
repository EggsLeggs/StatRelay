import type { Access } from 'payload'

import { isAdminUser } from '@/payload/access/isAdmin'
import type { ConnectionRequest, User } from '@/payload/payload-types'

const canDelete: Access<ConnectionRequest> = ({ req: { user } }) => {
  const typedUser = user as User | undefined
  if (isAdminUser(typedUser)) {
    return true
  }

  if (!typedUser?.id) {
    return false
  }

  return {
    createdBy: { equals: typedUser.id },
    status: { equals: 'pending' },
  }
}

export default canDelete
