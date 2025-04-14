import { Button } from '@/app/(frontend)/_components/ui/button'
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Sheet,
} from '@/app/(frontend)/_components/ui/sheet'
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
  // TODO move this to a context provider/zustand store

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="bg-orange-500 hover:bg-orange-600">Request New Integration</Button>
      </SheetTrigger>
      <SheetContent className="min-w-[700px]">
        {/* TODO make the width change properly */}
        <SheetHeader>
          <SheetTitle className="mb-4">Request New Integration</SheetTitle>
          <IntegrationRequestForm integrations={integrations} />
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
