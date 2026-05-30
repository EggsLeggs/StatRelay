import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { getRequestUser } from '@/lib/site-content'

export default async function HomePage() {
  const user = await getRequestUser()

  return (
    <div>
      <h1>StatRelay Frontend</h1>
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
          <h2>Welcome to StatRelay!</h2>
          <p>Please log in to access your account.</p>
          <Link href="/login">
            <Button variant="default">Login</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
