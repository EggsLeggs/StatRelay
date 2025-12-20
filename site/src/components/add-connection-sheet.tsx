'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { addConnection } from '@/actions/addConnection'
import type { SupportedConnection } from '@/payload/payload-types'
import { Plus } from '@phosphor-icons/react/dist/csr/Plus'
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { EmptyState } from './empty-state'

interface AddConnectionSheetProps {
  botId: string
  supportedConnections: SupportedConnection[]
  existingConnectionIds: string[]
}

export function AddConnectionSheet({ botId, supportedConnections, existingConnectionIds }: AddConnectionSheetProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('')
  const [connectionAuthToken, setConnectionAuthToken] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Filter out already connected sites
  const availableConnections = supportedConnections.filter(
    (conn) => !existingConnectionIds.includes(conn.id)
  )

  const selectedConnection = availableConnections.find((c) => c.id === selectedConnectionId)

  const handleSelectConnection = (connectionId: string) => {
    setSelectedConnectionId(connectionId)
    setError(null)
  }

  const handleContinue = () => {
    if (!selectedConnectionId) {
      setError('Please select a connection')
      return
    }
    setError(null)
    setStep(2)
  }

  const handleBack = () => {
    setStep(1)
    setError(null)
  }

  const handleSubmit = () => {
    if (!connectionAuthToken.trim()) {
      setError('Auth token is required')
      return
    }

    const formData = new FormData()
    formData.append('botId', botId)
    formData.append('supportedConnectionId', selectedConnectionId)
    formData.append('connectionAuthToken', connectionAuthToken.trim())

    startTransition(async () => {
      const result = await addConnection({ error: null, message: null }, formData)

      if (result.error) {
        setError(result.error)
      } else {
        // Success - close sheet and refresh data
        setOpen(false)
        router.refresh()
      }
    })
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      // Reset state when closing
      setStep(1)
      setSelectedConnectionId('')
      setConnectionAuthToken('')
      setError(null)
    }
  }

  const hasAvailableConnections = availableConnections.length > 0

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" weight="bold" />
          Add Connection
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {step === 1 ? 'Select Connection' : `Connect to ${selectedConnection?.displayName}`}
          </SheetTitle>
          <SheetDescription>
            {step === 1
              ? 'Choose a bot listing site to connect your bot to.'
              : 'Enter your API token to authenticate with this service.'}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {error && (
            <Card className="border-destructive bg-destructive/10 p-4">
              <CardTitle className="text-sm font-medium text-destructive">Error</CardTitle>
              <CardDescription className="text-sm text-destructive">{error}</CardDescription>
            </Card>
          )}

          {!hasAvailableConnections ? (
            <EmptyState
              icon={CheckCircle}
              title="All connected!"
              description="You've connected to all available bot listing sites. Want more? Request a new integration."
              action={{ label: 'Request Integration', href: '/dashboard/integration-request' }}
            />
          ) : step === 1 ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="connection-select">Bot Listing Site</Label>
                <Select value={selectedConnectionId} onValueChange={handleSelectConnection}>
                  <SelectTrigger id="connection-select">
                    <SelectValue placeholder="Select a connection..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableConnections.map((connection) => (
                      <SelectItem key={connection.id} value={connection.id}>
                        {connection.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleContinue}
                disabled={!selectedConnectionId}
                className="w-full"
              >
                Continue
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="auth-token">API Token</Label>
                <Input
                  id="auth-token"
                  type="password"
                  placeholder="Enter your API token..."
                  value={connectionAuthToken}
                  onChange={(e) => setConnectionAuthToken(e.target.value)}
                  disabled={isPending}
                />
                <p className="text-xs text-muted-foreground">
                  You can find this token in your {selectedConnection?.displayName} dashboard.
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleBack} disabled={isPending}>
                  <ArrowLeft className="mr-2 h-4 w-4" weight="bold" />
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isPending || !connectionAuthToken.trim()}
                  className="flex-1"
                >
                  {isPending ? 'Adding...' : 'Add Connection'}
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

