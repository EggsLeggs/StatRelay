'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, LoaderCircle, Pencil } from 'lucide-react'

import { updateIntegrationRequest } from '@/actions/requestIntegration'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ConnectionRequest } from '@/payload/payload-types'

const statusOptions: { value: ConnectionRequest['status']; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'implemented', label: 'Implemented' },
  { value: 'rejected', label: 'Rejected' },
]

type Props = {
  request: ConnectionRequest
}

export function IntegrationRequestAdminEdit({ request }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setError(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await updateIntegrationRequest(request.id, {
        connectionName: formData.get('connectionName') as string,
        siteUrl: formData.get('siteUrl') as string,
        requestDescription: formData.get('requestDescription') as string,
        status: formData.get('status') as ConnectionRequest['status'],
        statusMessage: (formData.get('statusMessage') as string) || null,
      })

      if (result.error) {
        setError(result.error)
        return
      }

      setOpen(false)
      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <Pencil className="mr-2 h-4 w-4" />
          Edit request
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit integration request</DialogTitle>
        </DialogHeader>

        <form key={open ? 'open' : 'closed'} onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              required
              disabled={isPending}
              defaultValue={request.status}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="statusMessage">Status message</Label>
            <Textarea
              id="statusMessage"
              name="statusMessage"
              disabled={isPending}
              rows={3}
              placeholder="Message shown to the requester (e.g. reason for rejection). Leave empty to clear."
              defaultValue=""
            />
          </div>

          <details className="group rounded-md border border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-sm font-medium select-none [&::-webkit-details-marker]:hidden">
              Request details
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-3 border-t border-border px-3 py-3">
              <div className="space-y-1.5">
                <Label htmlFor="connectionName">Integration name</Label>
                <Input
                  id="connectionName"
                  name="connectionName"
                  required
                  disabled={isPending}
                  defaultValue={request.connectionName}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="siteUrl">Site URL</Label>
                <Input
                  id="siteUrl"
                  name="siteUrl"
                  type="url"
                  required
                  disabled={isPending}
                  defaultValue={request.siteUrl}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="requestDescription">Description</Label>
                <Textarea
                  id="requestDescription"
                  name="requestDescription"
                  required
                  disabled={isPending}
                  rows={4}
                  defaultValue={request.requestDescription}
                />
              </div>
            </div>
          </details>

          {error ? <p className="text-xs text-destructive">{error}</p> : null}

          <DialogFooter className="gap-2 pt-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="relative" disabled={isPending}>
              <span data-ispending={isPending} className="data-[ispending=true]:opacity-0">
                Save changes
              </span>
              <LoaderCircle
                data-ispending={isPending}
                className="absolute inset-0 m-auto h-4 w-4 animate-spin opacity-0 data-[ispending=true]:opacity-100"
              />
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
