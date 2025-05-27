import Checkout from '@/components/embedded-checkout-form'
import { PageLayout } from '@/components/page-layout'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { DialogTitle } from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

export default function BillingDashboard() {
  return (
    <PageLayout header={<PageHeader />}>
      <Dialog>
        <DialogTrigger className="bg-primary text-primary-foreground p-4 rounded-sm">
          Open Test Billing Window
        </DialogTrigger>
        <DialogContent>
          <VisuallyHidden>
            <DialogTitle>Billing</DialogTitle>
          </VisuallyHidden>
          <Checkout />
        </DialogContent>
      </Dialog>
    </PageLayout>
  )
}

const PageHeader = () => {
  return (
    <div className="flex items-center gap-4 w-full">
      <div className="flex flex-1 items-center gap-4">
        <h1 className="text-4xl font-medium">Billing</h1>
      </div>
    </div>
  )
}
