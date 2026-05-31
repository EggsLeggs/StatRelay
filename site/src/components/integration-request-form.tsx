'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IntegrationRequestProgress } from '@/components/integration-request-progress'
import { type PaginatedDocs } from 'payload'
import { IntegrationsList } from './integrations-list'
import type { ConnectionRequest, SupportedConnection } from '@/payload/payload-types'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { requestIntegration } from '@/actions/requestIntegration'
import { useResettableActionState } from '@/lib/useResettableActionState'
import { CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { Card, CardDescription, CardTitle } from './ui/card'
import { IntegrationStatusBadge } from './status-badge'

function normalizeForSearch(value: string): string {
  return value.trim().toLowerCase()
}

function matchesSearch(query: string, ...values: (string | undefined | null)[]): boolean {
  if (!query) return true
  const normalized = normalizeForSearch(query)
  return values.some((value) => value && normalizeForSearch(value).includes(normalized))
}

export function IntegrationRequestForm({
  integrations,
  existingRequests,
  onSuccess,
}: {
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
  existingRequests: ConnectionRequest[]
  onSuccess?: () => void
}) {
  const [step, setStep] = useState(1)

  return (
    <div>
      <IntegrationRequestProgress step={step} />
      {step === 1 && (
        <CheckBeforeRequest
          integrations={integrations}
          existingRequests={existingRequests}
          setStep={setStep}
        />
      )}
      {step === 2 && <EnterDetails setStep={setStep} onSuccess={onSuccess} />}
      {step === 3 && (
        <div>
          <h3 className="font-semibold mb-2">Request Submitted</h3>
          <p className="mb-4">
            Your request has been submitted. We will review your request and get back to you as soon
            as possible.
          </p>
        </div>
      )}
    </div>
  )
}

function CheckBeforeRequest({
  integrations,
  existingRequests,
  setStep,
}: {
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
  existingRequests: ConnectionRequest[]
  setStep: (step: number) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredIntegrations = useMemo(
    () =>
      integrations.docs.filter((integration) =>
        matchesSearch(
          searchQuery,
          integration.displayName,
          integration.branding.pageUrl,
        ),
      ),
    [integrations.docs, searchQuery],
  )

  const filteredRequests = useMemo(
    () =>
      existingRequests.filter(
        (request) =>
          request.status !== 'implemented' &&
          matchesSearch(searchQuery, request.connectionName, request.siteUrl, request.id),
      ),
    [existingRequests, searchQuery],
  )

  const hasActiveDuplicate = useMemo(() => {
    if (!searchQuery.trim()) return false
    const normalized = normalizeForSearch(searchQuery)
    return existingRequests.some(
      (request) =>
        normalizeForSearch(request.connectionName) === normalized &&
        (request.status === 'pending' || request.status === 'assigned'),
    )
  }, [existingRequests, searchQuery])

  return (
    <div>
      <h3 className="font-semibold mb-2">Check before requesting</h3>
      <p className="mb-4">
        Search for existing live integrations and prior requests before submitting a new one.
      </p>
      <div className="mb-6">
        <Input
          placeholder="Search integrations and requests..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="mb-6">
        <h4 className="mb-2 text-sm font-medium">Live integrations</h4>
        {filteredIntegrations.length > 0 ? (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              These integrations already exist. Connect your bot from the integrations page instead
              of requesting a new one.
            </p>
            <IntegrationsList integrations={filteredIntegrations} />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {searchQuery.trim()
              ? 'No live integrations match your search.'
              : 'No live integrations to show. Start typing to search.'}
          </p>
        )}
      </div>

      <div className="mb-6">
        <h4 className="mb-2 text-sm font-medium">Existing requests</h4>
        {filteredRequests.length > 0 ? (
          <div className="space-y-2">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{request.connectionName}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <IntegrationStatusBadge status={request.status} />
                  <Link
                    href={`/dashboard/integration-request/${request.id}`}
                    className="text-sm text-primary underline hover:no-underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {searchQuery.trim()
              ? 'No existing requests match your search.'
              : 'No existing requests to show. Start typing to search.'}
          </p>
        )}
      </div>

      {hasActiveDuplicate ? (
        <Card className="bg-amber-500/10 border-amber-500/30 p-4 gap-2 mb-4">
          <CardTitle className="text-sm">Similar request already in progress</CardTitle>
          <CardDescription>
            A pending or assigned request with this name already exists. View the existing request
            above or choose a different name before continuing.
          </CardDescription>
        </Card>
      ) : null}

      <div className="flex justify-end">
        <Button variant="default" onClick={() => setStep(2)} disabled={hasActiveDuplicate}>
          Request a new integration
        </Button>
      </div>
    </div>
  )
}

function RequiredLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <Label htmlFor={htmlFor}>
      {children}
      <span className="text-destructive" aria-hidden="true">
        {' '}
        *
      </span>
    </Label>
  )
}

function EnterDetails({
  setStep,
  onSuccess,
}: {
  setStep: (step: number) => void
  onSuccess?: () => void
}) {
  const router = useRouter()
  const { state, formAction, isPending } = useResettableActionState<{
    error: null | string
    message: null | string
    formFields: {
      name: FormDataEntryValue | null
      url: FormDataEntryValue | null
      description: FormDataEntryValue | null
    } | null
  }>(requestIntegration, {
    error: null,
    message: '',
    formFields: null,
  })

  const { message, error, formFields } = state

  useEffect(() => {
    if (message) {
      setStep(3)
      router.refresh()
      onSuccess?.()
    }
  }, [message, setStep, router, onSuccess])

  return (
    <div>
      <h3 className="font-semibold mb-2">Enter Details</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        Please enter the details of the integration you would like to request. All fields are
        required.
      </p>
      <form action={formAction}>
        <div className="space-y-4">
          <div className="grid w-full gap-1.5">
            <RequiredLabel htmlFor="name">Integration Name</RequiredLabel>
            <Input
              id="name"
              name="name"
              required
              disabled={isPending}
              placeholder="e.g. Top.gg"
              defaultValue={formFields?.name as string | undefined}
            />
          </div>
          <div className="grid w-full gap-1.5">
            <RequiredLabel htmlFor="url">Site URL</RequiredLabel>
            <Input
              id="url"
              name="url"
              type="url"
              required
              disabled={isPending}
              placeholder="https://example.com"
              defaultValue={formFields?.url as string | undefined}
            />
          </div>
          <div className="grid w-full gap-1.5">
            <RequiredLabel htmlFor="description">Integration Description</RequiredLabel>
            <Textarea
              id="description"
              name="description"
              required
              disabled={isPending}
              placeholder="Explain a bit about the site and why it would be useful to add as an integration."
              defaultValue={formFields?.description as string | undefined}
            />
          </div>
        </div>
        <div className="flex justify-between mt-4">
          <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isPending}>
            Back
          </Button>
          <Button variant="default" disabled={isPending} className="relative">
            <p data-ispending={isPending} className="data-[isPending=true]:opacity-0">
              Submit Request
            </p>
            <CircleNotch
              data-ispending={isPending}
              className="data-[isPending=true]:opacity-100 opacity-0 absolute inset-0 m-auto animate-spin size-4"
              weight="bold"
            />
          </Button>
        </div>
        {error && (
          <Card className="bg-destructive text-destructive-foreground p-4 gap-2 mt-4">
            <CardTitle>Error</CardTitle>
            <CardDescription className="text-destructive-foreground">{error}</CardDescription>
          </Card>
        )}
      </form>
    </div>
  )
}
