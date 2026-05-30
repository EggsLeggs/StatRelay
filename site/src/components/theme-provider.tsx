'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

const THEME_STORAGE_KEY = 'statrelay-theme'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      storageKey={THEME_STORAGE_KEY}
      enableSystem
      enableColorScheme
    >
      {children}
    </NextThemesProvider>
  )
}
