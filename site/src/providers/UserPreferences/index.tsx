'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTheme } from 'next-themes'

import { updateUserPreferences } from '@/actions/userPreferences'
import {
  DEFAULT_USER_PREFERENCES,
  normalizeUserPreferences,
  type UserPreferences,
  type UserTheme,
} from '@/lib/user-preferences'
import { useAuth } from '@/providers/Auth'

type ContextValue = {
  preferences: UserPreferences
  seedPreferences: (preferences: UserPreferences) => void
  setThemePreference: (theme: UserTheme) => void
  setConnectionAnimationsPaused: (paused: boolean) => void
}

const Context = createContext<ContextValue | null>(null)

type Props = {
  children: React.ReactNode
}

export function UserPreferencesProvider({ children }: Props) {
  const { user, setUser } = useAuth()
  const { setTheme } = useTheme()
  const [preferences, setPreferences] = useState<UserPreferences>(
    DEFAULT_USER_PREFERENCES,
  )
  const appliedKeyRef = useRef<string | null>(null)

  const applyPreferences = useCallback(
    (next: UserPreferences) => {
      setPreferences(next)
      setTheme(next.theme)
    },
    [setTheme],
  )

  useEffect(() => {
    if (!user) {
      appliedKeyRef.current = null
      applyPreferences(DEFAULT_USER_PREFERENCES)
      return
    }

    const fromUser = user.preferences
    if (fromUser == null) {
      const normalized = DEFAULT_USER_PREFERENCES
      const key = `${user.id}:${normalized.theme}:${normalized.connectionAnimationsPaused}`
      if (appliedKeyRef.current === key) {
        return
      }
      appliedKeyRef.current = key
      applyPreferences(normalized)
      return
    }

    const normalized = normalizeUserPreferences(fromUser)
    const key = `${user.id}:${normalized.theme}:${normalized.connectionAnimationsPaused}`
    if (appliedKeyRef.current === key) {
      return
    }
    appliedKeyRef.current = key
    applyPreferences(normalized)
  }, [user, applyPreferences])

  const seedPreferences = useCallback(
    (next: UserPreferences) => {
      const normalized = normalizeUserPreferences(next)
      const key = `seed:${normalized.theme}:${normalized.connectionAnimationsPaused}`
      if (appliedKeyRef.current === key) {
        return
      }
      appliedKeyRef.current = key
      applyPreferences(normalized)
    },
    [applyPreferences],
  )

  const persistPatch = useCallback(
    async (patch: Partial<UserPreferences>) => {
      const optimistic = normalizeUserPreferences({ ...preferences, ...patch })
      applyPreferences(optimistic)

      const result = await updateUserPreferences(patch)
      if (result.error) {
        const rollback = normalizeUserPreferences(user?.preferences)
        applyPreferences(rollback)
        return
      }

      if (result.preferences && user) {
        setUser({ ...user, preferences: result.preferences })
        appliedKeyRef.current = `${user.id}:${result.preferences.theme}:${result.preferences.connectionAnimationsPaused}`
      }
    },
    [preferences, applyPreferences, user, setUser],
  )

  const setThemePreference = useCallback(
    (theme: UserTheme) => {
      void persistPatch({ theme })
    },
    [persistPatch],
  )

  const setConnectionAnimationsPaused = useCallback(
    (paused: boolean) => {
      void persistPatch({ connectionAnimationsPaused: paused })
    },
    [persistPatch],
  )

  const value = useMemo(
    () => ({
      preferences,
      seedPreferences,
      setThemePreference,
      setConnectionAnimationsPaused,
    }),
    [preferences, seedPreferences, setThemePreference, setConnectionAnimationsPaused],
  )

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useUserPreferences(): ContextValue {
  const ctx = useContext(Context)
  if (!ctx) {
    throw new Error('useUserPreferences must be used within UserPreferencesProvider')
  }
  return ctx
}
