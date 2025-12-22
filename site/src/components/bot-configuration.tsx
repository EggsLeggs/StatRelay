'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Media } from '@/components/media/media'
import type { Bot, SupportedConnection } from '@/payload/payload-types'
import { Copy } from '@phosphor-icons/react/dist/csr/Copy'
import { Check } from '@phosphor-icons/react/dist/csr/Check'
import { CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

type BotConnection = NonNullable<Bot['connections']>[number]

interface BotConfigurationProps {
  bot: Bot
}

function maskToken(token: string): string {
  if (token.length <= 4) {
    return '••••'
  }
  return `••••••••${token.slice(-4)}`
}

const EXAMPLE_REQUEST = `POST /api/bots/:bot_id/stats
Content-Type: application/json

{
  "guildCount": 1000,
  "shardCount": 1,
  "userCount": 10000
}`

const EXAMPLE_RESPONSE = `{
  "success": true,
  "message": "Stats posted successfully",
  "results": [
    {
      "connection": "Top.gg",
      "status": "success"
    }
  ]
}`

export function BotConfiguration({ bot }: BotConfigurationProps) {
  const [copiedEndpoint, setCopiedEndpoint] = useState(false)
  const [copiedRequest, setCopiedRequest] = useState(false)
  const [copiedResponse, setCopiedResponse] = useState(false)

  // Get base URL - use window.location.origin in browser, empty string for SSR (will be hydrated)
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
  const apiEndpoint = `${baseUrl}/api/bots/${bot.id}/stats`

  const copyToClipboard = async (text: string, setCopied: (value: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const connections = (bot.connections ?? []) as BotConnection[]
  const hasConnections = connections.length > 0

  return (
    <div className="space-y-4">
      {/* Bot Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Bot Information</CardTitle>
          <CardDescription>Basic details about your Discord bot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
              {bot.avatar ? (
                <img
                  src={bot.avatar}
                  alt={bot.name}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-2xl font-bold text-muted-foreground">
                  {bot.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold">{bot.name}</h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>
                  <span className="font-medium">Bot ID:</span> {bot.botId}
                </div>
                <div>
                  <span className="font-medium">Database ID:</span> {bot.id}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Endpoint */}
      <Card>
        <CardHeader>
          <CardTitle>API Endpoint</CardTitle>
          <CardDescription>Use this endpoint to post your bot stats</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex-1 rounded-md border bg-muted px-4 py-2 font-mono text-sm">
              {apiEndpoint}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => copyToClipboard(apiEndpoint, setCopiedEndpoint)}
            >
              {copiedEndpoint ? (
                <Check className="h-4 w-4" weight="bold" />
              ) : (
                <Copy className="h-4 w-4" weight="regular" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Connected Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Integrations</CardTitle>
          <CardDescription>
            {hasConnections
              ? 'Bot list sites where your stats are posted'
              : 'No integrations connected yet'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasConnections ? (
            <div className="space-y-3">
              {connections.map((connection) => {
                const supportedConnection = connection.supportedConnection as SupportedConnection
                const hasToken = Boolean(connection.connectionAuthToken)
                const isActive = hasToken

                return (
                  <div
                    key={connection.id}
                    className="flex items-center gap-4 rounded-lg border p-4"
                  >
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg relative"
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
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{supportedConnection.displayName}</h4>
                        <Badge variant={isActive ? 'success' : 'muted'}>
                          {isActive ? (
                            <span className="flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                              Active
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                              Inactive
                            </span>
                          )}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {connection.connectionAuthToken && (
                          <div>
                            <span className="font-medium">Auth Token:</span>{' '}
                            <span className="font-mono">{maskToken(connection.connectionAuthToken)}</span>
                          </div>
                        )}
                        {!connection.connectionAuthToken && (
                          <div className="text-amber-500">No authentication token configured</div>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {isActive ? (
                        <div className="flex items-center gap-2 text-green-400">
                          <CheckCircle className="h-5 w-5" weight="fill" />
                          <span className="text-sm font-medium">Ready</span>
                        </div>
                      ) : (
                        <div className="text-muted-foreground">
                          <span className="text-sm">Not configured</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
              <p>No integrations connected yet.</p>
              <p className="text-sm">Add connections above to start posting stats.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>API Documentation</CardTitle>
          <CardDescription>Example request and response for posting stats</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="request" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="request">Request</TabsTrigger>
              <TabsTrigger value="response">Response</TabsTrigger>
            </TabsList>
            <TabsContent value="request" className="mt-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Example HTTP request</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        EXAMPLE_REQUEST.replace(':bot_id', bot.id),
                        setCopiedRequest,
                      )
                    }
                  >
                    {copiedRequest ? (
                      <Check className="h-4 w-4 mr-1" weight="bold" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" weight="regular" />
                    )}
                    Copy
                  </Button>
                </div>
                <div className="rounded-md border">
                  <pre className="bg-muted p-4 overflow-x-auto text-sm">
                    <code>{EXAMPLE_REQUEST.replace(':bot_id', bot.id)}</code>
                  </pre>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="response" className="mt-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Example successful response</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(EXAMPLE_RESPONSE, setCopiedResponse)}
                  >
                    {copiedResponse ? (
                      <Check className="h-4 w-4 mr-1" weight="bold" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" weight="regular" />
                    )}
                    Copy
                  </Button>
                </div>
                <div className="rounded-md border">
                  <pre className="bg-muted p-4 overflow-x-auto text-sm">
                    <code>{EXAMPLE_RESPONSE}</code>
                  </pre>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p className="font-medium">Available fields:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>
                <code className="text-xs bg-muted px-1 py-0.5 rounded">guildCount</code> - Total
                number of servers (required)
              </li>
              <li>
                <code className="text-xs bg-muted px-1 py-0.5 rounded">shardCount</code> - Number
                of shards (optional)
              </li>
              <li>
                <code className="text-xs bg-muted px-1 py-0.5 rounded">userCount</code> - Total
                number of users (optional)
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
