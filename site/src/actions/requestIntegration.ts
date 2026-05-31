'use server'

import { revalidatePath } from 'next/cache'

import { isValidHttpUrl } from '@/lib/isValidUrl'
import { getAuthenticatedPayload } from '@/lib/payload-auth'
import { isAdminUser } from '@/payload/access/isAdmin'

type ActionResult = { error: string | null }

type RequestFormFields = {
  name: FormDataEntryValue | null
  url: FormDataEntryValue | null
  description: FormDataEntryValue | null
}

export const requestIntegration = async (
  _state: { error: null | string; message: null | string },
  formData: FormData,
): Promise<{
  error: null | string
  message: null | string
  formFields: RequestFormFields | null
}> => {
  const user = await getPayloadUser()
  if (!user) {
    return {
      error: 'You must be logged in to request an integration',
      message: null,
      formFields: null,
    }
  }

  const name = formData.get('name')
  const url = formData.get('url')
  const description = formData.get('description')

  const formFields: RequestFormFields = { name, url, description }

  if (!name || !url || !description) {
    return {
      error: 'Please fill out all fields',
      message: null,
      formFields,
    }
  }

  const urlString = url as string
  if (!isValidHttpUrl(urlString)) {
    return {
      error: 'Please enter a valid http or https URL',
      message: null,
      formFields,
    }
  }

  try {
    const { payload, user } = await getAuthenticatedPayload()

    await payload.create({
      collection: 'connectionRequests',
      draft: false,
      data: {
        connectionName: name as string,
        siteUrl: urlString,
        requestDescription: description as string,
        status: 'pending',
      },
      user,
      overrideAccess: false,
    })

    revalidatePath('/dashboard/integration-request')

    return {
      error: null,
      message: 'Integration request submitted successfully',
      formFields,
    }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to submit integration request',
      message: null,
      formFields,
    }
  }
}

export async function deleteIntegrationRequest(id: string): Promise<ActionResult> {
  try {
    const { payload, user } = await getAuthenticatedPayload()

    await payload.delete({
      collection: 'connectionRequests',
      id,
      user,
      overrideAccess: false,
    })

    revalidatePath('/dashboard/integration-request')
    revalidatePath(`/dashboard/integration-request/${id}`)

    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to delete integration request',
    }
  }
}

type UpdateIntegrationRequestInput = {
  connectionName: string
  siteUrl: string
  requestDescription: string
  status: 'pending' | 'assigned' | 'implemented' | 'rejected'
  statusMessage?: string | null
}

export async function updateIntegrationRequest(
  id: string,
  input: UpdateIntegrationRequestInput,
): Promise<ActionResult> {
  const { connectionName, siteUrl, requestDescription, status, statusMessage } = input

  if (!connectionName.trim() || !siteUrl.trim() || !requestDescription.trim()) {
    return { error: 'Please fill out all required fields' }
  }

  if (!isValidHttpUrl(siteUrl)) {
    return { error: 'Please enter a valid http or https URL' }
  }

  try {
    const { payload, user } = await getAuthenticatedPayload()

    if (!isAdminUser(user)) {
      return { error: 'You do not have permission to edit this request' }
    }

    await payload.update({
      collection: 'connectionRequests',
      id,
      data: {
        connectionName: connectionName.trim(),
        siteUrl: siteUrl.trim(),
        requestDescription: requestDescription.trim(),
        status,
        statusMessage: statusMessage?.trim() || null,
      },
      user,
      overrideAccess: false,
    })

    revalidatePath('/dashboard/integration-request')
    revalidatePath(`/dashboard/integration-request/${id}`)

    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to update integration request',
    }
  }
}
