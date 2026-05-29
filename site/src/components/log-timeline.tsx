'use client'

import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export type TimelineStatus =
  | 'draft'
  | 'in-progress'
  | 'arrived'
  | 'canceled'
  | 'pending'
  | 'accepted'
  | 'implemented'
  | 'rejected'

type NormalizedStatus = 'draft' | 'in-progress' | 'arrived' | 'canceled'
type StepState = 'pending' | 'active' | 'complete' | 'canceled'

type Props = {
  status: TimelineStatus
  variant?: 'relay' | 'integration'
}

const relayStepLabels = ['Triggered', 'Sending', 'Confirmed'] as const
const integrationStepLabels = ['Submitted', 'In review', 'Implemented'] as const

function normalizeTimelineStatus(status: TimelineStatus): NormalizedStatus {
  const map = {
    pending: 'draft',
    accepted: 'in-progress',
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

const stepStateLabels: Record<StepState, string> = {
  pending: 'Pending',
  active: 'In progress',
  complete: 'Complete',
  canceled: 'Canceled',
}

function getStepTooltip(label: string, state: StepState) {
  return `${label} — ${stepStateLabels[state]}`
}

export function LogTimeline({ status, variant = 'relay' }: Props) {
  const normalized = normalizeTimelineStatus(status)
  const labels = variant === 'integration' ? integrationStepLabels : relayStepLabels

  const steps = labels.map((label, stepIndex) => ({
    label,
    state: getStepState(normalized, stepIndex, variant),
  }))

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
                    step.state === 'canceled'
                      ? 'border-destructive bg-destructive'
                      : step.state === 'complete'
                        ? 'border-primary bg-primary'
                        : step.state === 'active'
                          ? 'border-dashed border-primary bg-primary/15'
                          : 'border-muted bg-muted',
                  )}
                  aria-label={getStepTooltip(step.label, step.state)}
                />
              </TooltipTrigger>
              <TooltipContent side="top">
                <p>{getStepTooltip(step.label, step.state)}</p>
              </TooltipContent>
            </Tooltip>
            {stepIdx !== steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 w-12',
                  step.state === 'canceled'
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
