import React from 'react'
import './globals.css'
import { AuthProvider } from '@/providers/Auth'

export const metadata = {
  description: 'A stat dissemination platform Discord bots',
  title: 'StatRelay',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  )
}
