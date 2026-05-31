'use client'

import { useEffect, useState, useTransition } from 'react'
import { Check, Copy, RefreshCw, Send } from 'lucide-react'

import { generateBotAuthTokenAction, rollBotAuthTokenAction } from '@/actions/botAuthToken'
import { useBot } from '@/components/bot-context'
import { DashboardTabs } from '@/components/dashboard-tabs'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MASKED_AUTH_TOKEN_DISPLAY } from '@/lib/bot-auth-token'
import {
  BOT_API_FRAMEWORKS,
  getBotApiExample,
  getExampleTokenPlaceholder,
  type BotApiExampleFramework,
} from '@/lib/bot-api-examples'
import type { PartialRelayStats } from '@/lib/relay-stats'

function CopyField({
  label,
  value,
  description,
}: {
  label: string
  value: string
  description?: string
}) {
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

type Props = {
  endpoint: string
  hasAuthToken: boolean
  initialStats: {
    serverCount: number
    shardCount: number
    userCount: number
  }
}

type TestRequestResult = {
  status: number
  body: unknown
}

type TestStatField = keyof PartialRelayStats

const TEST_STAT_FIELDS: Array<{
  key: TestStatField
  label: string
  inputId: string
  checkboxId: string
}> = [
  { key: 'serverCount', label: 'Server count', inputId: 'test-server-count', checkboxId: 'test-include-server-count' },
  { key: 'shardCount', label: 'Shard count', inputId: 'test-shard-count', checkboxId: 'test-include-shard-count' },
  { key: 'userCount', label: 'User count', inputId: 'test-user-count', checkboxId: 'test-include-user-count' },
]

function TestRequestCard({
  endpoint,
  revealedToken,
  hasAuthToken,
  initialStats,
}: {
  endpoint: string
  revealedToken: string | null
  hasAuthToken: boolean
  initialStats: Props['initialStats']
}) {
  const [serverCount, setServerCount] = useState(String(initialStats.serverCount))
  const [shardCount, setShardCount] = useState(String(initialStats.shardCount))
  const [userCount, setUserCount] = useState(String(initialStats.userCount))
  const [includeStats, setIncludeStats] = useState<Record<TestStatField, boolean>>({
    serverCount: true,
    shardCount: true,
    userCount: true,
  })
  const [authToken, setAuthToken] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TestRequestResult | null>(null)

  useEffect(() => {
    if (revealedToken) {
      setAuthToken(revealedToken)
    }
  }, [revealedToken])

  const statValues: Record<TestStatField, string> = {
    serverCount,
    shardCount,
    userCount,
  }

  const statSetters: Record<TestStatField, (value: string) => void> = {
    serverCount: setServerCount,
    shardCount: setShardCount,
    userCount: setUserCount,
  }

  function parseStats():
    | { ok: true; stats: PartialRelayStats }
    | { ok: false; message: string } {
    const stats: PartialRelayStats = {}

    for (const field of TEST_STAT_FIELDS) {
      if (!includeStats[field.key]) {
        continue
      }

      const parsed = Number(statValues[field.key])
      if (!Number.isFinite(parsed)) {
        return { ok: false, message: `${field.key} must be a valid number.` }
      }

      stats[field.key] = parsed
    }

    if (Object.keys(stats).length === 0) {
      return { ok: false, message: 'Select at least one stat to send.' }
    }

    return { ok: true, stats }
  }

  function handleSendTest() {
    setError(null)
    setResult(null)

    const token = (revealedToken ?? authToken).trim()
    if (!token) {
      setError(
        hasAuthToken
          ? 'Paste your auth token to send a test request. Tokens are only shown once when generated or rolled.'
          : 'Generate an auth token before sending a test request.',
      )
      return
    }

    const parsedStats = parseStats()
    if (!parsedStats.ok) {
      setError(parsedStats.message)
      return
    }

    startTransition(async () => {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(parsedStats.stats),
        })

        let body: unknown
        try {
          body = await response.json()
        } catch {
          body = { message: 'Response was not valid JSON.' }
        }

        setResult({ status: response.status, body })
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Test request failed.')
      }
    })
  }

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="px-5 pb-0">
        <CardTitle className="text-base">Test request</CardTitle>
        <CardDescription>
          Send a manual stat update to your relay endpoint and inspect the response. Uncheck stats
          you do not want to include in the request body.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {TEST_STAT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id={field.checkboxId}
                  checked={includeStats[field.key]}
                  onCheckedChange={(checked) =>
                    setIncludeStats((current) => ({
                      ...current,
                      [field.key]: checked === true,
                    }))
                  }
                />
                <Label htmlFor={field.inputId}>{field.label}</Label>
              </div>
              <Input
                id={field.inputId}
                type="number"
                min={0}
                value={statValues[field.key]}
                disabled={!includeStats[field.key]}
                onChange={(event) => statSetters[field.key](event.target.value)}
              />
            </div>
          ))}
        </div>

        {!revealedToken ? (
          <div className="space-y-2">
            <Label htmlFor="test-auth-token">Auth token</Label>
            <Input
              id="test-auth-token"
              type="password"
              autoComplete="off"
              placeholder={hasAuthToken ? 'Paste your sr_… token' : 'Generate a token first'}
              value={authToken}
              onChange={(event) => setAuthToken(event.target.value)}
              disabled={!hasAuthToken}
              className="font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">
              Use the token you copied when it was generated or rolled. StatRelay cannot show it
              again later.
            </p>
          </div>
        ) : null}

        <Button
          type="button"
          onClick={() => void handleSendTest()}
          disabled={isPending || !hasAuthToken}
        >
          <Send className="mr-2 h-4 w-4" />
          {isPending ? 'Sending…' : 'Send test request'}
        </Button>

        {error ? <p className="text-xs text-destructive">{error}</p> : null}

        {result ? (
          <div className="space-y-2">
            <Label>Response</Label>
            <pre className="overflow-x-auto rounded-md border bg-muted/40 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {`HTTP ${result.status}\n\n${JSON.stringify(result.body, null, 2)}`}
            </pre>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function BotApiView({ endpoint, hasAuthToken: initialHasAuthToken, initialStats }: Props) {
  const { bot } = useBot()
  const [hasAuthToken, setHasAuthToken] = useState(initialHasAuthToken)
  const [revealedToken, setRevealedToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [framework, setFramework] = useState<BotApiExampleFramework>('curl')
  const [exampleCopied, setExampleCopied] = useState(false)
  const [rollDialogOpen, setRollDialogOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const tokenPlaceholder = getExampleTokenPlaceholder(hasAuthToken, revealedToken)
  const example = getBotApiExample(framework, {
    endpoint,
    tokenPlaceholder,
  })

  function handleGenerate() {
    setError(null)
    startTransition(async () => {
      const result = await generateBotAuthTokenAction(bot.id)
      if (result.error) {
        setError(result.error)
        return
      }

      setHasAuthToken(true)
      setRevealedToken(result.token ?? null)
    })
  }

  function openRollDialog() {
    setError(null)
    setRollDialogOpen(true)
  }

  function closeRollDialog() {
    if (isPending) return
    setRollDialogOpen(false)
  }

  function confirmRoll() {
    setError(null)
    startTransition(async () => {
      const result = await rollBotAuthTokenAction(bot.id)
      if (result.error) {
        setError(result.error)
        return
      }

      setRollDialogOpen(false)
      setHasAuthToken(true)
      setRevealedToken(result.token ?? null)
    })
  }

  async function copyExample() {
    await navigator.clipboard.writeText(example)
    setExampleCopied(true)
    window.setTimeout(() => setExampleCopied(false), 1500)
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <h1 className="mb-2 text-2xl font-semibold tracking-tight">API</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Send your bot&apos;s stats to StatRelay from your code using the endpoint and auth token below.
        </p>
      </div>

      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Connection details</CardTitle>
          <CardDescription>Use these values in your bot to post stats to StatRelay.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-5">
          <CopyField
            label="Bot ID"
            value={bot.id}
            description="Your StatRelay bot identifier."
          />
          <CopyField
            label="Endpoint"
            value={endpoint}
            description="POST your stats to this URL."
          />

          <div className="space-y-2">
            <Label>Auth token</Label>
            <p className="text-xs text-muted-foreground">
              Bearer token used to authenticate stat updates. Copy it when generated or rolled — it
              won&apos;t be shown again.
            </p>

            {revealedToken ? (
              <div className="space-y-3">
                <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
                  <p className="mb-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                    Copy this token now. You won&apos;t be able to view it again after leaving this page.
                  </p>
                  <CopyField label="New auth token" value={revealedToken} />
                </div>
                <Button type="button" variant="outline" onClick={openRollDialog} disabled={isPending}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Roll token
                </Button>
              </div>
            ) : hasAuthToken ? (
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={MASKED_AUTH_TOKEN_DISPLAY}
                  className="font-mono text-xs text-muted-foreground"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={openRollDialog}
                  disabled={isPending}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Roll token
                </Button>
              </div>
            ) : (
              <Button type="button" onClick={handleGenerate} disabled={isPending}>
                Generate token
              </Button>
            )}

            {error ? <p className="text-xs text-destructive">{error}</p> : null}
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Example request</CardTitle>
          <CardDescription>
            Pick a framework to see how to POST server, shard, and user counts to your endpoint.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-5">
          <DashboardTabs
            tabs={BOT_API_FRAMEWORKS.map((item) => item.id)}
            value={framework}
            onChange={setFramework}
            formatLabel={(id) => BOT_API_FRAMEWORKS.find((item) => item.id === id)?.label ?? id}
          />

          <div className="relative">
            <pre className="overflow-x-auto rounded-md border bg-muted/40 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {example}
            </pre>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="absolute top-3 right-3"
              onClick={() => void copyExample()}
            >
              {exampleCopied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              Copy
            </Button>
          </div>
        </CardContent>
      </Card>

      <TestRequestCard
        endpoint={endpoint}
        revealedToken={revealedToken}
        hasAuthToken={hasAuthToken}
        initialStats={initialStats}
      />
    </div>

      <AlertDialog
        open={rollDialogOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            setRollDialogOpen(true)
          } else {
            closeRollDialog()
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Roll auth token?</AlertDialogTitle>
            <AlertDialogDescription>
              Rolling the auth token will invalidate the current one. Update your bot code before
              continuing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={() => void confirmRoll()}
            >
              {isPending ? 'Rolling…' : 'Roll token'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
