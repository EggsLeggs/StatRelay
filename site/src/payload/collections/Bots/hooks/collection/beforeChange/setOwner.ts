import { Bot } from '@/payload/payload-types'
import { BeforeChangeHook } from 'node_modules/payload/dist/collections/config/types'

export const setOwner: BeforeChangeHook<Bot> = async ({ req: { user }, operation, data }) => {
  if (operation === 'create' && user) {
    data.owner = user.id
  }
  return data
}
