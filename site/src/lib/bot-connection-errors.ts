const DUPLICATE_CONNECTION_MESSAGE = 'This bot is already connected to that integration.'

export function mapBotConnectionError(error: unknown): string | null {
  if (!error || typeof error !== 'object') {
    return null
  }

  const maybeError = error as { code?: number; message?: string; cause?: unknown }

  if (maybeError.code === 11000) {
    return DUPLICATE_CONNECTION_MESSAGE
  }

  if (typeof maybeError.message === 'string') {
    if (
      maybeError.message.includes('botConnections_bot_integration_unique') ||
      maybeError.message.includes('E11000')
    ) {
      return DUPLICATE_CONNECTION_MESSAGE
    }
  }

  if (maybeError.cause) {
    return mapBotConnectionError(maybeError.cause)
  }

  return null
}
