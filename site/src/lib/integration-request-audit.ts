import type { ConnectionRequest } from '@/payload/payload-types'

export type IntegrationRequestActivityEvent = {
  id: string
  timestamp: string
  actor: 'user' | 'admin' | 'system'
  actorUserId?: string
  actorName?: string
  action: string
  summary: string
  status: 'success' | 'warning' | 'error'
  details?: Record<string, unknown>
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'pending',
  assigned: 'assigned',
  implemented: 'implemented',
  rejected: 'rejected',
}

function lowercaseFirst(value: string): string {
  if (!value) return value
  return value.charAt(0).toLowerCase() + value.slice(1)
}

/** Phrase shown after the actor name, e.g. "submitted integration request for …" */
export function formatActivityDescription(event: IntegrationRequestActivityEvent): string {
  switch (event.action) {
    case 'request_submitted': {
      const quoted = event.summary.match(/for "(.+?)"/)?.[1]
      if (quoted) return `submitted integration request for "${quoted}"`
      return lowercaseFirst(event.summary.replace(/^submitted\s+/i, 'submitted '))
    }
    case 'status_changed': {
      const newStatus = event.details?.newStatus
      if (typeof newStatus === 'string') {
        return `changed status to ${STATUS_LABELS[newStatus] ?? newStatus}`
      }
      if (/assigned for review/i.test(event.summary)) return 'assigned request for review'
      if (/integration implemented/i.test(event.summary)) return 'marked integration as implemented'
      if (/request rejected/i.test(event.summary)) return 'rejected the request'
      const match = event.summary.match(/Status changed to (.+)/i)
      if (match) return `changed status to ${match[1].toLowerCase()}`
      return lowercaseFirst(event.summary)
    }
    case 'status_message_updated':
      return 'updated the status message'
    default:
      return lowercaseFirst(event.summary)
  }
}

export function getActivityActorLabel(event: IntegrationRequestActivityEvent): string {
  if (event.actorName) {
    return event.actorName
  }

  switch (event.actor) {
    case 'admin':
      return 'Admin'
    case 'system':
      return 'System'
    default:
      return 'User'
  }
}

export function sanitizeActivityLogForUser(
  activityLog: unknown,
): IntegrationRequestActivityEvent[] {
  if (!activityLog || !Array.isArray(activityLog)) return []

  return activityLog.filter(isValidActivityEvent).map((event) => {
    const { actorName: _actorName, actorUserId: _actorUserId, ...rest } = event
    return rest
  })
}

function createLegacyActivityEvent(
  partial: Omit<IntegrationRequestActivityEvent, 'id' | 'timestamp'> & { timestamp?: string },
): IntegrationRequestActivityEvent {
  const timestamp = partial.timestamp ?? new Date().toISOString()
  return {
    id: `${partial.action}-${timestamp}`,
    timestamp,
    actor: partial.actor,
    action: partial.action,
    summary: partial.summary,
    status: partial.status,
    details: partial.details,
  }
}

function buildLegacyTimeline(request: ConnectionRequest): IntegrationRequestActivityEvent[] {
  const submittedDetails: Record<string, string> = {}
  if (request.requestDescription) {
    submittedDetails.requestDescription = request.requestDescription
  }
  if (request.siteUrl) {
    submittedDetails.siteUrl = request.siteUrl
  }

  const events: IntegrationRequestActivityEvent[] = [
    createLegacyActivityEvent({
      timestamp: request.createdAt,
      actor: 'user',
      action: 'request_submitted',
      summary: `submitted integration request for "${request.connectionName}"`,
      status: 'success',
      ...(Object.keys(submittedDetails).length > 0 ? { details: submittedDetails } : {}),
    }),
  ]

  if (request.status !== 'pending') {
    const statusSummary: Record<ConnectionRequest['status'], string> = {
      pending: '',
      assigned: 'assigned request for review',
      implemented: 'marked integration as implemented',
      rejected: 'rejected the request',
    }

    const statusDetails: Record<string, string> = {
      previousStatus: 'pending',
      newStatus: request.status,
    }
    if (request.statusMessage) {
      statusDetails.statusMessage = request.statusMessage
    }

    events.push(
      createLegacyActivityEvent({
        timestamp: request.updatedAt,
        actor: 'admin',
        action: 'status_changed',
        summary: statusSummary[request.status],
        status: request.status === 'rejected' ? 'warning' : 'success',
        details: statusDetails,
      }),
    )
  }

  return events.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )
}

function isValidActivityEvent(value: unknown): value is IntegrationRequestActivityEvent {
  if (!value || typeof value !== 'object') return false
  const event = value as Record<string, unknown>
  return (
    typeof event.id === 'string' &&
    typeof event.timestamp === 'string' &&
    typeof event.actor === 'string' &&
    typeof event.action === 'string' &&
    typeof event.summary === 'string' &&
    typeof event.status === 'string'
  )
}

function parseActivityLog(
  activityLog: ConnectionRequest['activityLog'],
): IntegrationRequestActivityEvent[] {
  if (!activityLog || !Array.isArray(activityLog)) return []
  return activityLog.filter(isValidActivityEvent)
}

export function getIntegrationRequestTimeline(
  request: ConnectionRequest,
): IntegrationRequestActivityEvent[] {
  const parsed = parseActivityLog(request.activityLog)
  const log = parsed.length > 0 ? parsed : buildLegacyTimeline(request)
  return [...log].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )
}

function getEventStatusMessage(event: IntegrationRequestActivityEvent): string | null {
  const message = event.details?.statusMessage
  if (typeof message !== 'string' || !message.trim()) return null
  return message
}

/** Latest status message from activity log (most recent status or message update). */
export function getLatestStatusMessage(
  events: IntegrationRequestActivityEvent[],
): string | null {
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i]
    if (event.action === 'status_message_updated') {
      return getEventStatusMessage(event)
    }
    if (event.action === 'status_changed') {
      const message = getEventStatusMessage(event)
      if (message) return message
    }
  }
  return null
}

export function formatRelativeTime(iso: string, referenceTime = Date.now()): string {
  const diff = referenceTime - new Date(iso).getTime()
  const sec = Math.floor(diff / 1000)
  if (sec < 60) return sec <= 1 ? 'just now' : `${sec}s ago`
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  return `${day}d ago`
}
