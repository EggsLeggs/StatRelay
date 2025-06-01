import { admin } from '@/payload/access/admin'
import { User } from '@/payload/payload-types'
import { Access } from 'payload'

const ownerOrAdmin: Access<User> = async ({ req }) => {
  // Scenario #1 - User is admin
  if (admin({ req })) return true

  // Scenario #2 - User is owner of the note
  return {
    id: {
      equals: req.user?.id,
    },
  }
}

export default ownerOrAdmin
