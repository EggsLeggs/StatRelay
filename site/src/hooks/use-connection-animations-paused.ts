'use client'

import { useUserPreferences } from '@/providers/UserPreferences'

export function useConnectionAnimationsPaused() {
  const { preferences, setConnectionAnimationsPaused } = useUserPreferences()
  return [preferences.connectionAnimationsPaused, setConnectionAnimationsPaused] as const
}
