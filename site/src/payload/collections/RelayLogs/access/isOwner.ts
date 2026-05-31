import type { Access } from 'payload'

const isOwner: Access = ({ req: { user } }) => {
  if (!user) return false
  return {
    owner: {
      equals: user.id,
    },
  }
}

export default isOwner
