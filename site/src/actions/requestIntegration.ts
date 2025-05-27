'use server'

import { getPayloadUser, payloadClient } from '@/lib/payload'

export const requestIntegration = async (
  _state: { error: null | string; message: null | string },
  formData: FormData,
): Promise<{
  error: null | string
  message: null | string
  formFields: { name: FormDataEntryValue | null; description: FormDataEntryValue | null } | null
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
  const description = formData.get('description')

  const formFields = { name, description }

  if (!name || !description) {
    return {
      error: 'Please fill out all fields',
      message: null,
      formFields,
    }
  }

  payloadClient.create({
    collection: 'connectionRequests',
    data: {
      connectionName: name as string,
      requestDescription: description as string,
    },
    overrideAccess: false,
    user: user,
  })

  return {
    error: null,
    message: 'Integration request submitted successfully',
    formFields,
  }
}
