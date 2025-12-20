'use client'
import { IntegrationRequestProgress } from '@/components/integration-request-progress'
import { type PaginatedDocs } from 'payload'
import { IntegrationsList } from './integrations-list'
import type { SupportedConnection } from '@/payload/payload-types'
import { useEffect, useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { requestIntegration } from '@/actions/requestIntegration'
import { useResettableActionState } from '@/lib/useResettableActionState'
import { CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { Card, CardDescription, CardTitle } from './ui/card'

export function IntegrationRequestForm({
  integrations,
}: {
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
}) {
  const [step, setStep] = useState(1)

  return (
    <div>
      <IntegrationRequestProgress step={step} />
      {step === 1 && <CheckExisting integrations={integrations} setStep={setStep} />}
      {step === 2 && <EnterDetails setStep={setStep} />}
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

function CheckExisting({
  integrations,
  setStep,
}: {
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
  setStep: (step: number) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredIntegrations = integrations.docs.filter(
    (integration) =>
      integration.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.branding.pageUrl.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div>
      <h3 className="font-semibold mb-2">Search through integrations</h3>
      <p className="mb-4">
        Before you request a new integration, please check if the integration you need already
        exists.
      </p>
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Search integrations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button variant="default" onClick={() => setStep(2)}>
              Confirm Integration Doesn&apos;t Exist
            </Button>
          </div>
        </div>
      </div>
      <IntegrationsList integrations={filteredIntegrations} />
    </div>
  )
}

function EnterDetails({ setStep }: { setStep: (step: number) => void }) {
  const { state, formAction, isPending } = useResettableActionState<{
    error: null | string
    message: null | string
    formFields: { name: FormDataEntryValue | null; description: FormDataEntryValue | null } | null
  }>(requestIntegration, {
    error: null,
    message: '',
    formFields: null,
  })

  const { message, error, formFields } = state

  useEffect(() => {
    if (message) {
      setStep(3)
    }
  }, [message, setStep])

  return (
    <div>
      <h3 className="font-semibold mb-2">Enter Details</h3>
      <p className="mb-4">Please enter the details of the integration you would like to request.</p>
      <form action={formAction}>
        <div className="space-y-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="name">Integration Name</Label>
            <Input
              id="name"
              name="name"
              required
              disabled={isPending}
              defaultValue={formFields?.name as string | undefined}
            />
          </div>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="description">Integration Description</Label>
            <Textarea
              id="description"
              name="description"
              required
              disabled={isPending}
              defaultValue={formFields?.description as string | undefined}
            />
          </div>
        </div>
        <div className="flex justify-end mt-4">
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
