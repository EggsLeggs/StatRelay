import { cn } from '@/app/(frontend)/_lib/utils'

interface TimelineProps {
  status: 'draft' | 'in-progress' | 'arrived' | 'canceled'
}

export function LogTimeline({ status }: TimelineProps) {
  const steps = [
    { id: 1, complete: status !== 'draft' },
    { id: 2, complete: status === 'in-progress' || status === 'arrived' },
    { id: 3, complete: status === 'arrived' },
  ]

  return (
    <div className="flex items-center">
      {steps.map((step, stepIdx) => (
        <div key={step.id} className="flex items-center">
          <div
            className={cn(
              'w-4 h-4 rounded-full border-2',
              status === 'canceled'
                ? 'border-destructive bg-destructive'
                : step.complete
                  ? 'border-primary bg-primary'
                  : 'border-muted bg-muted',
            )}
          />
          {stepIdx !== steps.length - 1 && (
            <div
              className={cn(
                'h-0.5 w-12',
                status === 'canceled'
                  ? 'bg-destructive'
                  : step.complete
                    ? 'bg-primary'
                    : 'bg-muted',
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}
