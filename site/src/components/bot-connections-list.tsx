import { Media } from './media/media'
import type { Bot, SupportedConnection } from '@/payload/payload-types'
import { Plugs } from '@phosphor-icons/react/dist/ssr/Plugs'
import { EmptyState } from './empty-state'

type BotConnection = NonNullable<Bot['connections']>[number]

interface BotConnectionsListProps {
  connections: BotConnection[]
  addConnectionHref?: string
}

export function BotConnectionsList({ connections, addConnectionHref }: BotConnectionsListProps) {
  if (!connections || connections.length === 0) {
    return (
      <EmptyState
        icon={Plugs}
        title="No connections yet"
        description="Connect your bot to listing sites to automatically post stats."
        action={addConnectionHref ? { label: 'Add Connection', href: addConnectionHref } : undefined}
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {connections.map((connection) => {
        const supportedConnection = connection.supportedConnection as SupportedConnection
        
        return (
          <div key={connection.id} className="flex items-center gap-3 rounded-lg border p-4">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg text-white relative"
              style={{ backgroundColor: supportedConnection.branding?.logoBackgroundColor }}
            >
              {supportedConnection.branding?.logo && (
                <Media
                  imgClassName="object-cover"
                  className="w-3/4 h-3/4"
                  priority
                  resource={supportedConnection.branding.logo}
                />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium">{supportedConnection.displayName}</h4>
              {supportedConnection.branding?.pageUrl && (
                <a
                  href={supportedConnection.branding.pageUrl}
                  className="text-sm text-muted-foreground underline hover:text-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {supportedConnection.branding.pageUrl}
                </a>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

