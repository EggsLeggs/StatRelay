import React from 'react'
import './globals.css'
import { AuthProvider } from '@/components/providers/Auth'
import { ThemeProvider } from 'next-themes'

export const metadata = {
  description: 'A stat dissemination platform Discord bots',
  title: 'StatRelay',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <main>{children}</main>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
