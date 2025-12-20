import Checkout from '@/components/embedded-checkout-form'
import { PageLayout } from '@/components/page-layout'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { DialogTitle } from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

export default function BillingDashboard() {
  return (
    <PageLayout header={<PageHeader />}>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Manage Billing</Button>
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
    <div className="flex items-center justify-between w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-medium">Billing</h1>
        <p className="text-sm text-muted-foreground">
          Manage your subscription and payments
        </p>
      </div>
    </div>
  )
}
