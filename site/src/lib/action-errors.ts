import { mapBotConnectionError } from '@/lib/bot-connection-errors'
import { isTransientMongoNetworkError } from '@/lib/mongodb-compat'

const ALLOWED_USER_MESSAGES = new Set([
  'Unauthorized',
  'Bot not found or access denied',
  'Connection not found',
  'You do not have permission to edit this request',
  'User not authenticated',
])

function resolveActionErrorMessage(error: unknown): string | null {
  const botConnectionMessage = mapBotConnectionError(error)
  if (botConnectionMessage) {
    return botConnectionMessage
  }

  if (isTransientMongoNetworkError(error)) {
    return "We couldn't reach the database. Please wait a moment and try again."
  }

  if (error instanceof Error) {
    if (error.message === 'Unauthorized') {
      return 'You must be signed in to do that.'
    }

    if (ALLOWED_USER_MESSAGES.has(error.message)) {
      return error.message
    }
  }

  if (error && typeof error === 'object' && 'cause' in error) {
    return resolveActionErrorMessage((error as { cause: unknown }).cause)
  }

  return null
}

export function toActionErrorMessage(error: unknown, fallback: string): string {
  console.error('[action error]', error)
  return resolveActionErrorMessage(error) ?? fallback
}
