'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

const wait = (ms = 3000) => new Promise((resolve) => setTimeout(resolve, ms))

export const requestIntegration = async (
  _state: { error: null | string; message: null | string },
  formData: FormData,
): Promise<{
  error: null | string
  message: null | string
  formFields: { name: FormDataEntryValue | null; description: FormDataEntryValue | null } | null
}> => {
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

  ;(await getPayload({ config })).create({
    collection: 'connectionRequests',
    data: {
      connectionName: name as string,
      requestDescription: description as string,
      status: 'pending', // TODO this shouldnt need to be set here
    },
    overrideAccess: true, // TODO remove this line when access control is implemented
  })

  return {
    error: null,
    message: 'Integration request submitted successfully',
    formFields,
  }
}
