import { redirect } from 'next/navigation'

import { stripe } from '@/lib/stripe'
import { PageLayout } from '@/components/page-layout'

export default async function BillingDashboard({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const { sessionId } = await params

  if (!sessionId) throw new Error('Please provide a valid session_id (`cs_test_...`)')

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['line_items', 'payment_intent'],
  })
  const status = session.status
  const customerEmail = session.customer_details?.email

  if (status === 'open') {
    return redirect('/')
  }

  if (status === 'complete') {
    return (
      <PageLayout header={<PageHeader />}>
        <section id="success">
          <p>
            We appreciate your business! A confirmation email will be sent to {customerEmail}. If
            you have any questions, please email{' '}
          </p>
          <a href="mailto:orders@example.com">orders@example.com</a>.
        </section>
      </PageLayout>
    )
  }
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
