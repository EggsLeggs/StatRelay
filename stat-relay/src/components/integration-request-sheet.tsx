import { IntegrationRequestProgress } from '@/components/integration-request-progress'
import { Button } from '@/components/ui/button'
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Sheet,
} from '@/components/ui/sheet'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { IntegrationRequestForm } from './integration-request-form'

export async function IntegrationRequestSheet() {
  const payload = await getPayload({ config: configPromise })
  const integrations = await payload.find({
    collection: 'supportedConnections',
    draft: false,
    limit: 1000,
    // overrideAccess: false,
    pagination: false,
    select: {
      displayName: true,
      branding: true,
    },
  })

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="bg-orange-500 hover:bg-orange-600">New Integration Request</Button>
      </SheetTrigger>
      <SheetContent className="min-w-[700px]">
        {/* TODO make the width change properly */}
        <SheetHeader>
          <SheetTitle className="mb-4">New Integration Request</SheetTitle>
          <IntegrationRequestForm integrations={integrations} />
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
