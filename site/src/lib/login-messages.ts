export const LOGIN_MESSAGE_REASONS = {
  'session-expired': {
    title: 'Welcome back',
    description: 'Please log back into your account to visit the dashboard.',
  },
  auth_failed: {
    title: 'Sign in failed',
    description: 'Discord sign in did not complete. Please try again.',
  },
} as const

export type LoginMessageReason = keyof typeof LOGIN_MESSAGE_REASONS

export function getLoginMessage(reason: string | null): {
  title?: string
  description?: string
} {
  if (!reason || !Object.hasOwn(LOGIN_MESSAGE_REASONS, reason)) {
    return {}
  }

  return LOGIN_MESSAGE_REASONS[reason as LoginMessageReason]
}
