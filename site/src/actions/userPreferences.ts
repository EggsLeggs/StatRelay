'use server'

import { getAuthenticatedPayload } from '@/lib/payload-auth'
import type { RecentBot } from '@/lib/recent-bots'
import {
  normalizeUserPreferences,
  type UserPreferences,
  type UserTheme,
} from '@/lib/user-preferences'

export type UserPreferencesPatch = {
  theme?: UserTheme
  connectionAnimationsPaused?: boolean
  recentBots?: RecentBot[]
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
    console.error('Error saving user preferences:', err)
    return {
      error: 'Failed to save preferences',
    }
  }
}
