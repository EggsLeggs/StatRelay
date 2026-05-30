'use client'

import type { PaginatedDocs } from 'payload'

import { IntegrationRequestForm } from '@/components/integration-request-form'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { ConnectionRequest, SupportedConnection } from '@/payload/payload-types'

type Props = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
  existingRequests: ConnectionRequest[]
}

export function IntegrationRequestSheet({
  open,
  onOpenChange,
  integrations,
  existingRequests,
}: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="min-w-[700px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="mb-4">Request integration</SheetTitle>
          <IntegrationRequestForm
            key={open ? 'open' : 'closed'}
            integrations={integrations}
            existingRequests={existingRequests}
            onSuccess={() => onOpenChange?.(false)}
          />
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
