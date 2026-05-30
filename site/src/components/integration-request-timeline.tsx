'use client'

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleDot,
  MessageSquare,
  Plus,
  Shield,
  User,
  X,
} from 'lucide-react'

import {
  formatActivityDescription,
  formatRelativeTime,
  getActivityActorLabel,
  type IntegrationRequestActivityEvent,
} from '@/lib/integration-request-audit'

const iconSm = 'h-3.5 w-3.5 shrink-0'

const STATUS_ORDER: Record<string, number> = {
  pending: 0,
  assigned: 1,
  implemented: 2,
  rejected: 3,
}

function ActorIcon({ actor }: { actor: IntegrationRequestActivityEvent['actor'] }) {
  if (actor === 'admin') return <Shield className="h-3 w-3 text-muted-foreground" aria-hidden />
  if (actor === 'system') return <CircleDot className="h-3 w-3 text-muted-foreground" aria-hidden />
  return <User className="h-3 w-3 text-muted-foreground" aria-hidden />
}

function EventCircleIcon({ event }: { event: IntegrationRequestActivityEvent }) {
  if (event.action === 'status_message_updated') {
    return <MessageSquare className={iconSm} aria-hidden />
  }

  if (event.action === 'request_submitted') {
    return <Plus className={iconSm} aria-hidden />
  }

  if (event.action === 'status_changed') {
    const newStatus = event.details?.newStatus
    const previousStatus = event.details?.previousStatus

    if (newStatus === 'rejected') {
      return <X className={iconSm} aria-hidden />
    }
    if (newStatus === 'implemented') {
      return <Check className={iconSm} aria-hidden />
    }

    if (
      typeof newStatus === 'string' &&
      typeof previousStatus === 'string' &&
      (STATUS_ORDER[newStatus] ?? 0) < (STATUS_ORDER[previousStatus] ?? 0)
    ) {
      return <ArrowLeft className={iconSm} aria-hidden />
    }

    return <ArrowRight className={iconSm} aria-hidden />
  }

  return <CircleDot className={iconSm} aria-hidden />
}

function getStatusMessage(event: IntegrationRequestActivityEvent): string | null {
  const message = event.details?.statusMessage
  if (typeof message !== 'string' || !message.trim()) return null
  return message
}

function TimelineEvent({
  event,
  isLast,
  referenceTime,
}: {
  event: IntegrationRequestActivityEvent
  isLast: boolean
  referenceTime: number
}) {
  const statusMessage = getStatusMessage(event)

  return (
    <li className="relative flex gap-3 pb-6 last:pb-0">
      {!isLast ? (
        <div
          className="pointer-events-none absolute top-7 bottom-0 left-3.5 w-px -translate-x-1/2 bg-border"
          aria-hidden
        />
      ) : null}
      <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
        <EventCircleIcon event={event} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm leading-snug text-foreground">
          <span className="inline-flex items-center gap-1 font-medium">
            <ActorIcon actor={event.actor} />
            {getActivityActorLabel(event)}
          </span>{' '}
          <span className="text-muted-foreground">{formatActivityDescription(event)}</span>
          <span className="text-muted-foreground"> · </span>
          <span className="font-mono text-xs text-muted-foreground">
            {formatRelativeTime(event.timestamp, referenceTime)}
          </span>
        </p>

        {statusMessage ? (
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
            <span className="font-semibold text-foreground">Status message:</span> {statusMessage}
          </p>
        ) : null}
      </div>
    </li>
  )
}

export function IntegrationRequestTimeline({
  events,
  referenceTime,
}: {
  events: IntegrationRequestActivityEvent[]
  referenceTime: number
}) {
  if (events.length === 0) {
    return (
      <p className="py-8 text-center font-mono text-xs text-muted-foreground">
        No activity recorded for this request
      </p>
    )
  }

  return (
    <ol className="relative" aria-label="Request activity">
      {events.map((event, index) => (
        <TimelineEvent
          key={event.id}
          event={event}
          isLast={index === events.length - 1}
          referenceTime={referenceTime}
        />
      ))}
    </ol>
  )
}
