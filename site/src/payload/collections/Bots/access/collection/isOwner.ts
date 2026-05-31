import { Bot } from '@/payload/payload-types'
import { Access } from 'payload'

const isOwner: Access<Bot> = ({ req: { user } }) => {
  if (!user) return false
  return {
    owner: {
      equals: user.id,
    },
  }
}

export default isOwner
