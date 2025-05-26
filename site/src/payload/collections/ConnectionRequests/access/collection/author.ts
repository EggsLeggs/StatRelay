import { admin } from '@/payload/access/admin'
import { Bot } from '@/payload/payload-types'
import { Access } from 'payload'

const authorOrAdmin: Access<Bot> = async ({ req }) => {
  // Scenario #1 - User is admin
  if (admin({ req })) return true

  // Scenario #2 - User is owner of the note
  return {
    createdBy: {
      equals: req.user?.id,
    },
  }
}

export default authorOrAdmin
