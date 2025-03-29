'use client'
import React from 'react'

export function IntegrationRequestProgress({ step }: { step: number }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                step === i ? 'bg-primary text-primary-foreground' : 'border bg-background'
              }`}
            >
              {i}
            </div>
            <span className={step === i ? 'font-medium' : 'text-muted-foreground'}>
              {i === 1 ? 'Check Existing' : i === 2 ? 'Enter Details' : 'Request Submitted'}
            </span>
          </div>
          {i < 3 && <div className="h-px flex-1 bg-muted-foreground/20" />}
        </React.Fragment>
      ))}
    </div>
  )
}
