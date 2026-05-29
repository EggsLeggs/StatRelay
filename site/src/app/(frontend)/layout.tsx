import React from 'react'
import './globals.css'
import { AuthProvider } from '@/providers/Auth'
import { ThemeProvider } from '@/components/theme-provider'

export const metadata = {
  description: 'A stat dissemination platform Discord bots',
  title: 'StatRelay',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
