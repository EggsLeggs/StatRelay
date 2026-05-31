import type { Access } from 'payload'

import { admin } from '@/payload/access/admin'

/** Signed-in users may add bots; admins can create via the admin panel too. */
const canCreate: Access = ({ req }) => {
  if (admin({ req })) return true
  return Boolean(req.user)
}

export default canCreate
