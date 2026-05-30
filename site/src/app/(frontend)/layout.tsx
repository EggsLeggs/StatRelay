import React from 'react'
import './globals.css'
import { AuthProvider } from '@/providers/Auth'
import { ConsentManager } from '@/components/consent-manager'
import { ThemeProvider } from '@/components/theme-provider'
import { UserPreferencesProvider } from '@/providers/UserPreferences'

export const metadata = {
  description: 'A stat dissemination platform Discord bots',
  title: 'StatRelay',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ConsentManager>
          <ThemeProvider>
            <AuthProvider>
              <UserPreferencesProvider>{children}</UserPreferencesProvider>
            </AuthProvider>
          </ThemeProvider>
        </ConsentManager>
      </body>
    </html>
  )
}
