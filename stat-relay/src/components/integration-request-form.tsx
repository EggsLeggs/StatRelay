'use client'
import { IntegrationRequestProgress } from '@/components/integration-request-progress'
import { type PaginatedDocs } from 'payload'
import { IntegrationsList } from './integrations-list'
import type { SupportedConnection } from '@/payload-types'
import { useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'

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
      {step === 2 && <EnterDetails />}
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
              Confirm Integration Doesn't Exist
            </Button>
          </div>
        </div>
      </div>
      <IntegrationsList integrations={filteredIntegrations} />
    </div>
  )
}

function EnterDetails() {
  return (
    <div>
      <h3 className="font-semibold mb-2">Enter Details</h3>
      <p className="mb-4">Please enter the details of the integration you would like to request.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Input
          // label="Integration Name"
          />
        </div>
        <div>
          <Input
          // label="Integration Description"
          />
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <Button variant="default">Submit Request</Button>
      </div>
    </div>
  )
}
