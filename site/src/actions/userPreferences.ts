'use server'

import { getAuthenticatedPayload } from '@/lib/payload-auth'
import {
  normalizeUserPreferences,
  type UserPreferences,
  type UserTheme,
} from '@/lib/user-preferences'

export type UserPreferencesPatch = {
  theme?: UserTheme
  connectionAnimationsPaused?: boolean
}

type ActionResult = { error: string | null; preferences?: UserPreferences }

export async function updateUserPreferences(
  patch: UserPreferencesPatch,
): Promise<ActionResult> {
  try {
    const { payload, user } = await getAuthenticatedPayload()
    const preferences = normalizeUserPreferences({
      ...normalizeUserPreferences(user.preferences),
      ...patch,
    })

    await payload.update({
      collection: 'users',
      id: user.id,
      data: { preferences },
      user,
      overrideAccess: false,
    })

    return { error: null, preferences }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to save preferences',
    }
  }
}
