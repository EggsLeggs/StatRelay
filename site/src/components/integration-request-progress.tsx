'use client'
import React from 'react'
import { cn } from '@/lib/utils'

export function IntegrationRequestProgress({ step }: { step: number }) {
  const steps = [
    { num: 1, label: 'Check Existing' },
    { num: 2, label: 'Enter Details' },
    { num: 3, label: 'Request Submitted' },
  ]

  return (
    <div className="mb-6 flex items-center gap-2">
      {steps.map((s, idx) => (
        <React.Fragment key={s.num}>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium',
                step >= s.num
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-background text-muted-foreground',
              )}
            >
              {s.num}
            </div>
            <span
              className={cn(
                'text-sm',
                step >= s.num ? 'font-medium' : 'text-muted-foreground',
              )}
            >
              {s.label}
            </span>
          </div>
          {idx < steps.length - 1 && (
            <div
              className={cn(
                'h-px flex-1',
                step > s.num ? 'bg-primary' : 'bg-border',
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}
