'use client'

import { useEffect, useRef } from 'react'

import {
  normalizeUserPreferences,
  type UserPreferencesInput,
} from '@/lib/user-preferences'
import { useUserPreferences } from '@/providers/UserPreferences'

type Props = {
  preferences: UserPreferencesInput | null | undefined
}

/** Applies server-loaded user preferences before /api/users/me returns */
export function SeedUserPreferences({ preferences }: Props) {
  const { seedPreferences } = useUserPreferences()
  const seededRef = useRef(false)

  useEffect(() => {
    if (seededRef.current) {
      return
    }
    seededRef.current = true
    seedPreferences(normalizeUserPreferences(preferences))
  }, [preferences, seedPreferences])

  return null
}
