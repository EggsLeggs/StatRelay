import { isAdminUser } from '@/payload/access/isAdmin'
import type { ConnectionRequest, User } from '@/payload/payload-types'

export function getCreatedById(
  doc: Pick<ConnectionRequest, 'createdBy'> | undefined,
): string | undefined {
  if (!doc?.createdBy) return undefined
  return typeof doc.createdBy === 'string' ? doc.createdBy : doc.createdBy.id
}

export function isPublisherOrAdmin(
  user: User | null | undefined,
  doc: Pick<ConnectionRequest, 'createdBy'> | undefined,
): boolean {
  if (isAdminUser(user)) return true
  if (!user?.id) return false
  return getCreatedById(doc) === user.id
}
