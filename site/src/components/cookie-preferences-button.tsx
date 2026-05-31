'use client'

import { ConsentDialogLink, useConsentManager } from '@c15t/nextjs'
import { Cookie } from 'lucide-react'

/**
 * Shown only where c15t assigns a regulated jurisdiction (not `NONE`).
 */
export function CookiePreferencesButton() {
  const { locationInfo, hasFetchedBanner, isLoadingConsentInfo } = useConsentManager()

  const jurisdiction = locationInfo?.jurisdiction
  const canChooseCookies =
    !isLoadingConsentInfo &&
    hasFetchedBanner &&
    jurisdiction != null &&
    jurisdiction !== 'NONE'

  if (!canChooseCookies) {
    return null
  }

  return (
    <ConsentDialogLink className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">
      <Cookie className="h-4 w-4 shrink-0" />
      Cookie preferences
    </ConsentDialogLink>
  )
}
