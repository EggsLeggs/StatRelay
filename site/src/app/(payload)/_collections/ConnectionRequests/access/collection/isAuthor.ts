import { Bot } from '@/payload-types'
import { Access } from 'payload'

const isAuthor: Access<Bot> = async ({ req: { user } }) => {
  // Scenario #1 - User is owner of the note
  return {
    createdBy: {
      equals: user?.id,
    },
  }
}

export default isAuthor
