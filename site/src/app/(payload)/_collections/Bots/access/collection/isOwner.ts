import { Bot } from '@/payload-types'
import { Access } from 'payload'

const isOwner: Access<Bot> = async ({ req: { user } }) => {
  // Scenario #1 - User is owner of the note
  return {
    owner: {
      equals: user?.id,
    },
  }
}

export default isOwner
