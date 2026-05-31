import { randomUUID } from 'crypto'

import type { IntegrationRequestActivityEvent } from '@/lib/integration-request-audit'
import { isAdminUser } from '@/payload/access/isAdmin'
import type { User } from '@/payload/payload-types'

export function getActivityActorFromUser(
  user: User,
): Pick<IntegrationRequestActivityEvent, 'actor' | 'actorUserId' | 'actorName'> {
  return {
    actor: isAdminUser(user) ? 'admin' : 'user',
    actorUserId: user.id,
    actorName: user.name ?? user.email ?? undefined,
  }
}

export function createActivityEvent(
  partial: Omit<IntegrationRequestActivityEvent, 'id' | 'timestamp'> & { timestamp?: string },
): IntegrationRequestActivityEvent {
  return {
    id: randomUUID(),
    timestamp: partial.timestamp ?? new Date().toISOString(),
    actor: partial.actor,
    actorUserId: partial.actorUserId,
    actorName: partial.actorName,
    action: partial.action,
    summary: partial.summary,
    status: partial.status,
    details: partial.details,
  }
}
