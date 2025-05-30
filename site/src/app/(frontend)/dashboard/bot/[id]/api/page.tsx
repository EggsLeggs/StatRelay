import { ApiEndpointDocs } from '@/components/api-endpoint-docs'
import { PageLayout } from '@/components/page-layout'
import { Card } from '@/components/ui/card'

const BotAPIDashboardPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  return (
    <PageLayout
      header={
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-medium">API Documentation</h1>
          <p className="text-muted-foreground">
            Learn how to integrate with our API to submit your bot's statistics
          </p>
        </div>
      }
    >
      <div className="space-y-8">
        <ApiEndpointDocs
          endpoint={`/bots/${id}/stats`}
          method="POST"
          description="Submit your bot's statistics to update the counts across all connected platforms."
          botId={id}
        />
      </div>
    </PageLayout>
  )
}

export default BotAPIDashboardPage
