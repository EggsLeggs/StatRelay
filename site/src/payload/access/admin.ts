import type { AccessArgs } from 'payload'

import type { User } from '@/payload/payload-types'
import { isAdminUser } from '@/payload/access/isAdmin'

type isAdmin = (args: AccessArgs<User>) => boolean

export const admin: isAdmin = ({ req: { user } }) => isAdminUser(user)
