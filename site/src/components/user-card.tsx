'use client'

import Image from 'next/image'
import { useAuth } from '@/components/providers/Auth'
import { SignOut } from '@phosphor-icons/react/dist/csr/SignOut'

export const UserCard = () => {
  const { user, logout } = useAuth()
  return (
    <div className="rounded-lg border border-gray-300 group">
      <div className="flex items-center gap-2 p-2 hover:bg-gray-50">
        {user?.avatar && (
          <Image
            src={user.avatar}
            alt="User Avatar"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full border border-gray-300"
          />
        )}
        <div>
          <div className="mt-2 text-sm font-semibold">{user?.name}</div>
          <div className="text-xs text-gray-500">{user?.email}</div>
        </div>
      </div>
      <div
        onClick={logout}
        className="bg-orange-500 hover:bg-orange-600 text-white text-center rounded-b-md max-h-0 overflow-hidden transition-all duration-300 group-hover:max-h-10 group-hover:py-1.5 cursor-pointer flex items-center gap-2 justify-center"
      >
        <SignOut className="h-4 w-4" weight="regular" />
        <p>Logout</p>
      </div>
    </div>
  )
}
