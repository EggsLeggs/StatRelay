import { User } from '@/payload/payload-types'
import { CollectionAfterLoginHook } from 'payload'

export const checkBanStatus: CollectionAfterLoginHook<User> = async ({ user }) => {
  if (user && (user.flags || []).includes('banned')) {
    throw new Error('Your account has been banned.')
  }
}
