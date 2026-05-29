import type { Access } from 'payload'

const isBotOwner: Access = ({ req: { user } }) => {
  if (!user) return false
  return {
    'bot.owner': {
      equals: user.id,
    },
  }
}

export default isBotOwner
