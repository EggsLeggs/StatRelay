'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { useBot } from '@/components/bot-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

function CopyField({ label, value, description }: { label: string; value: string; description?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      <div className="flex gap-2">
        <Input readOnly value={value} className="font-mono text-xs" />
        <Button type="button" variant="outline" size="icon" onClick={() => void copy()} aria-label={`Copy ${label}`}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

export function BotApiView() {
  const { bot } = useBot()

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-6 overflow-y-auto">
      <div>
        <p className="text-xs font-medium text-foreground">API & relay</p>
        <p className="text-xs text-muted-foreground">
          Connection details StatRelay uses to post stats for this bot.
        </p>
      </div>

      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Bot credentials</CardTitle>
          <CardDescription>Identifiers used across integrations and relay jobs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-5">
          <CopyField label="Payload ID" value={bot.id} description="Internal StatRelay reference for this bot." />
          <CopyField
            label="Discord application ID"
            value={bot.botId ?? '—'}
            description="Your bot's Discord application ID."
          />
        </CardContent>
      </Card>

      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Relay defaults</CardTitle>
          <CardDescription>Global settings applied unless an integration overrides them.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-5">
          <CopyField label="Default relay interval" value="15 minutes" />
          <CopyField label="Webhook callback URL" value={`https://statrelay.app/api/bots/${bot.id}/relay`} />
          <Separator />
          <p className="text-xs text-muted-foreground">
            Per-integration endpoints and headers are configured on the integration board. Active relays
            inherit these defaults unless overridden.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
