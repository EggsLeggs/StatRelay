import { cn } from '@/lib/utils'

interface TimelineProps {
  status: 'draft' | 'in-progress' | 'arrived' | 'canceled'
}

export function LogTimeline({ status }: TimelineProps) {
  const steps = [
    { id: 1, label: 'Request', complete: status !== 'draft' },
    { id: 2, label: 'Processing', complete: status === 'in-progress' || status === 'arrived' },
    { id: 3, label: 'Completed', complete: status === 'arrived' },
  ]

  return (
    <div className="flex items-center">
      {steps.map((step, stepIdx) => (
        <div key={step.id} className="flex items-center">
          <div
            className={cn(
              'w-2 h-2 rounded-full',
              status === 'canceled'
                ? 'bg-destructive'
                : step.complete
                  ? 'bg-primary'
                  : 'bg-muted',
            )}
          />
          {stepIdx !== steps.length - 1 && (
            <div
              className={cn(
                'h-0.5 w-8',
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
