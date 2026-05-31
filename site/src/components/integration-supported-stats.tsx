import { Badge } from '@/components/ui/badge'
import type { CatalogIntegration } from '@/components/bot-integrations-view'
import { getIntegrationBodyOptions, getSupportedStatLabels } from '@/lib/integration-stats'
import type { SupportedConnection } from '@/payload/payload-types'

type Props = {
  integration:
    | Pick<SupportedConnection, 'apiConfiguration'>
    | SupportedConnection
    | CatalogIntegration
  className?: string
}

export function IntegrationSupportedStats({ integration, className }: Props) {
  const labels = getSupportedStatLabels(getIntegrationBodyOptions(integration))

  if (labels.length === 0) {
    return <p className="text-xs text-muted-foreground">No stat fields configured.</p>
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-1.5">
        {labels.map((label) => (
          <Badge key={label} variant="secondary" className="font-normal">
            {label}
          </Badge>
        ))}
      </div>
    </div>
  )
}
