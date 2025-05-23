import { headers as getHeaders } from 'next/headers.js'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload/payload.config'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function HomePage() {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  return (
    <div>
      <h1>Stat Relay Frontend</h1>
      {user ? (
        <div>
          <h2>Welcome back, {user.name}!</h2>
          <p>Your email is {user.email}</p>
          <Link href="/dashboard">
            <Button variant="default">Go To Dashboard</Button>
          </Link>
        </div>
      ) : (
        <div>
          <h2>Welcome to Stat Relay!</h2>
          <p>Please log in to access your account.</p>
          <Link href="/login">
            <Button variant="default">Login</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
