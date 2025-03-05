'use client'
import { useAuth } from '../_providers/Auth'
import { Button } from './ui/button'

export const LogoutButton = () => {
  const { logout } = useAuth()
  return (
    <Button className="w-full" onClick={logout}>
      Logout
    </Button>
  )
}
