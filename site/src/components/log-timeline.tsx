'use client'

import { cn } from '@/lib/utils'
import type { RelayTimelineProgress } from '@/lib/relay-log-timeline'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export type TimelineStatus =
  | 'draft'
  | 'in-progress'
  | 'arrived'
  | 'canceled'
  | 'pending'
  | 'assigned'
  | 'implemented'
  | 'rejected'

type NormalizedStatus = 'draft' | 'in-progress' | 'arrived' | 'canceled'
type StepState = 'pending' | 'active' | 'complete' | 'canceled'

type Props =
  | {
      variant?: 'integration'
      status: TimelineStatus
      relayProgress?: never
    }
  | {
      variant: 'relay'
      status?: TimelineStatus
      relayProgress: RelayTimelineProgress
    }

const relayStepLabels = ['Received', 'Sending', 'Confirmed'] as const
const integrationStepLabels = ['Submitted', 'In review', 'Implemented'] as const

function normalizeTimelineStatus(status: TimelineStatus): NormalizedStatus {
  const map = {
    pending: 'draft',
    assigned: 'in-progress',
    implemented: 'arrived',
    rejected: 'canceled',
  } as const

  if (status in map) {
    return map[status as keyof typeof map]
  }

  return status as NormalizedStatus
}

function getStepState(
  normalized: NormalizedStatus,
  stepIndex: number,
  variant: 'relay' | 'integration',
): StepState {
  if (normalized === 'canceled') return 'canceled'
  if (normalized === 'arrived') return 'complete'

  if (normalized === 'in-progress') {
    if (variant === 'relay') {
      if (stepIndex < 2) return 'complete'
      return 'active'
    }
    if (stepIndex === 0) return 'complete'
    if (stepIndex === 1) return 'active'
    return 'pending'
  }

  if (normalized === 'draft') {
    if (stepIndex === 0) return 'active'
    return 'pending'
  }

  return 'pending'
}

function getRelayStepState(progress: RelayTimelineProgress, stepIndex: number): StepState {
  if (progress.outcome === 'rejected') {
    if (stepIndex === 0) return progress.received ? 'complete' : 'active'
    if (stepIndex === 1) return 'complete'
    return 'pending'
  }

  if (stepIndex === 0) {
    return progress.received ? 'complete' : 'active'
  }

  if (stepIndex === 1) {
    if (progress.sending.active) return 'active'
    if (progress.sending.sent.length > 0) return 'complete'
    return 'pending'
  }

  if (progress.outcome === 'in_progress') {
    if (progress.confirmed.active) return 'active'
    if (progress.confirmed.items.length > 0) return 'active'
    return 'pending'
  }

  return 'complete'
}

function getFailureStepIndex(outcome: RelayTimelineProgress['outcome']): number | null {
  switch (outcome) {
    case 'rejected':
      return 1
    case 'partial':
    case 'failed':
      return 2
    default:
      return null
  }
}

function getRelayStepDotClass(
  stepIndex: number,
  stepState: StepState,
  progress: RelayTimelineProgress,
): string {
  const failureStep = getFailureStepIndex(progress.outcome)
  const isFailureStep =
    failureStep === stepIndex &&
    progress.outcome !== 'in_progress' &&
    progress.outcome !== 'success'

  if (isFailureStep) {
    if (progress.outcome === 'partial') {
      return 'border-foreground bg-yellow-500'
    }
    return 'border-foreground bg-destructive'
  }

  if (stepState === 'pending' || stepState === 'canceled') {
    return 'border-foreground bg-muted'
  }

  if (stepState === 'active') {
    return 'border-dashed border-primary bg-primary/15'
  }

  return 'border-foreground bg-foreground'
}

function getRelayConnectorClass(
  stepIndex: number,
  stepState: StepState,
  progress: RelayTimelineProgress,
): string {
  const failureStep = getFailureStepIndex(progress.outcome)

  if (stepState === 'canceled' || stepState === 'pending') {
    return 'bg-muted'
  }

  if (
    failureStep !== null &&
    progress.outcome !== 'in_progress' &&
    progress.outcome !== 'success' &&
    stepIndex >= failureStep
  ) {
    return 'bg-muted'
  }

  if (stepState === 'complete' || stepState === 'active') {
    return 'bg-foreground'
  }

  return 'bg-muted'
}

const stepStateLabels: Record<StepState, string> = {
  pending: 'Pending',
  active: 'In progress',
  complete: 'Complete',
  canceled: 'Canceled',
}

function getRelayStepTooltip(label: string, state: StepState, progress: RelayTimelineProgress) {
  const base = `${label} — ${stepStateLabels[state]}`

  if (label === 'Sending') {
    const parts: string[] = [base]
    if (progress.sending.sent.length > 0) {
      parts.push(`Sent: ${progress.sending.sent.join(', ')}`)
    }
    if (progress.sending.pending.length > 0) {
      parts.push(`Pending: ${progress.sending.pending.join(', ')}`)
    }
    return parts.join('\n')
  }

  if (label === 'Confirmed') {
    const parts: string[] = [base]
    for (const item of progress.confirmed.items) {
      const code = item.status != null ? ` (${item.status})` : ''
      parts.push(`${item.name}: ${item.ok ? 'OK' : 'Failed'}${code}`)
    }
    return parts.join('\n')
  }

  return base
}

function getStepTooltip(label: string, state: StepState) {
  return `${label} — ${stepStateLabels[state]}`
}

export function LogTimeline(props: Props) {
  const variant = props.variant ?? 'relay'
  const labels = variant === 'integration' ? integrationStepLabels : relayStepLabels

  const steps =
    variant === 'relay' && 'relayProgress' in props && props.relayProgress
      ? labels.map((label, stepIndex) => ({
          label,
          state: getRelayStepState(props.relayProgress, stepIndex),
        }))
      : labels.map((label, stepIndex) => ({
          label,
          state: getStepState(
            normalizeTimelineStatus((props as { status: TimelineStatus }).status ?? 'draft'),
            stepIndex,
            variant,
          ),
        }))

  const relayProgress =
    variant === 'relay' && 'relayProgress' in props ? props.relayProgress : undefined

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center">
        {steps.map((step, stepIdx) => (
          <div key={step.label} className="flex items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'h-4 w-4 rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    relayProgress
                      ? getRelayStepDotClass(stepIdx, step.state, relayProgress)
                      : step.state === 'canceled'
                        ? 'border-destructive bg-destructive'
                        : step.state === 'complete'
                          ? 'border-primary bg-primary'
                          : step.state === 'active'
                            ? 'border-dashed border-primary bg-primary/15'
                            : 'border-muted bg-muted',
                  )}
                  aria-label={
                    relayProgress
                      ? getRelayStepTooltip(step.label, step.state, relayProgress)
                      : getStepTooltip(step.label, step.state)
                  }
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs whitespace-pre-line">
                <p>
                  {relayProgress
                    ? getRelayStepTooltip(step.label, step.state, relayProgress)
                    : getStepTooltip(step.label, step.state)}
                </p>
              </TooltipContent>
            </Tooltip>
            {stepIdx !== steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 w-12',
                  relayProgress
                    ? getRelayConnectorClass(stepIdx, step.state, relayProgress)
                    : step.state === 'canceled'
                      ? 'bg-destructive'
                      : step.state === 'complete'
                        ? 'bg-primary'
                        : 'bg-muted',
                )}
              />
            )}
          </div>
        ))}
      </div>
    </TooltipProvider>
  )
}
