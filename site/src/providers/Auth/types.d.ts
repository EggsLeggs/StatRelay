import type { Permissions } from 'payload/auth'

import type { User } from '@/payload/payload-types'

export type Login = (redirect?: string | null) => Promise<void>

export type Logout = () => Promise<void>

export interface AuthContext {
  login: Login
  logout: Logout
  permissions?: null | Permissions
  setPermissions: (permissions: null | Permissions) => void
  setUser: (user: null | User) => void
  user?: null | User
}
