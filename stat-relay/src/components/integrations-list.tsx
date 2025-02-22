'use client'
import { useState } from 'react'

import { Media } from './media/media'
import { Input } from './ui/input'
import { Button } from './ui/button'
import type { PaginatedDocs } from 'payload'
import type { SupportedConnection } from '@/payload-types'

export function IntegrationsList({
  integrations,
}: {
  integrations: {
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }[]
}) {
  return integrations.length > 0 ? (
    <div className="grid gap-4 sm:grid-cols-2">
      {integrations.map((integration) => (
        <div key={integration.id} className="flex items-center gap-3 rounded-lg border p-4">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white relative"
            style={{ backgroundColor: integration.branding.logoBackgroundColor }}
          >
            <Media
              imgClassName="object-cover"
              className="w-3/4 h-3/4"
              priority
              resource={integration.branding.logo}
            />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium">{integration.displayName}</h4>
                <a
                  href={integration.branding.pageUrl}
                  className="text-sm text-muted-foreground underline hover:text-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {integration.branding.pageUrl}
                </a>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="text-center text-muted-foreground pt-4">No integrations found.</div>
  )
}
