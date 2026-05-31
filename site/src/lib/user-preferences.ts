import {
  normalizeRecentBots,
  type RecentBot,
} from '@/lib/recent-bots'

export const USER_THEME_OPTIONS = ['system', 'dark', 'light'] as const

export type UserTheme = (typeof USER_THEME_OPTIONS)[number]

export type UserPreferences = {
  theme: UserTheme
  connectionAnimationsPaused: boolean
  recentBots: RecentBot[]
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'system',
  connectionAnimationsPaused: false,
  recentBots: [],
}

export function isUserTheme(value: unknown): value is UserTheme {
  return (
    typeof value === 'string' &&
    (USER_THEME_OPTIONS as readonly string[]).includes(value)
  )
}

export type UserPreferencesInput = {
  theme?: UserTheme | null
  connectionAnimationsPaused?: boolean | null
  recentBots?: Array<{
    id?: string | null
    name?: string | null
    avatar?: string | null
    accessedAt?: number | null
  }> | null
}

export function normalizeUserPreferences(
  value: UserPreferencesInput | null | undefined,
): UserPreferences {
  return {
    theme: isUserTheme(value?.theme) ? value.theme : DEFAULT_USER_PREFERENCES.theme,
    connectionAnimationsPaused:
      typeof value?.connectionAnimationsPaused === 'boolean'
        ? value.connectionAnimationsPaused
        : DEFAULT_USER_PREFERENCES.connectionAnimationsPaused,
    recentBots: normalizeRecentBots(value?.recentBots),
  }
}
