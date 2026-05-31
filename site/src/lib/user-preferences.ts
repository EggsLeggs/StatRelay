export const USER_THEME_OPTIONS = ['system', 'dark', 'light'] as const

export type UserTheme = (typeof USER_THEME_OPTIONS)[number]

export type UserPreferences = {
  theme: UserTheme
  connectionAnimationsPaused: boolean
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'system',
  connectionAnimationsPaused: false,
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
  }
}
