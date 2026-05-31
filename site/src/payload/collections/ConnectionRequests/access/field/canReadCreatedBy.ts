import type { FieldAccess } from 'payload'

import { isPublisherOrAdmin } from '../isPublisherOrAdmin'
import type { ConnectionRequest, User } from '@/payload/payload-types'

const canReadCreatedBy: FieldAccess<ConnectionRequest, User> = ({ req: { user }, doc }) => {
  return isPublisherOrAdmin(user, doc)
}

export default canReadCreatedBy
