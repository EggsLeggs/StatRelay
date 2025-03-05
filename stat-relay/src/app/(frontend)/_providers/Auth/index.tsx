'use client'
import { Permissions } from 'payload'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

import type { User } from '@/payload-types'
import type { AuthContext, Login, Logout } from './types'

import { rest } from './rest'
import { redirect } from 'next/navigation'
import { env } from '@/env'
import qs from 'qs'

const Context = createContext({} as AuthContext)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<null | User>()
  const [permissions, setPermissions] = useState<null | Permissions>(null)

  const login = useCallback<Login>(async (redirectUrl) => {
    const state = {
      redirect: redirectUrl,
    }

    redirect(
      `${env.NEXT_PUBLIC_URL}/api/users/oauth/discord?state=${encodeURIComponent(qs.stringify(state))}`,
    )
  }, [])

  const logout = useCallback<Logout>(async () => {
    await rest(`${env.NEXT_PUBLIC_URL}/api/users/logout`)
    setUser(null)
    return
  }, [])

  // On mount, get user and set
  useEffect(() => {
    const fetchMe = async () => {
      const user = await rest(
        `${env.NEXT_PUBLIC_URL}/api/users/me`,
        {},
        {
          method: 'GET',
        },
      )
      setUser(user)
    }
    void fetchMe()
  }, [])

  return (
    <Context.Provider
      value={{
        login,
        logout,
        permissions,
        setPermissions,
        setUser,
        user,
      }}
    >
      {children}
    </Context.Provider>
  )
}

type UseAuth<T = User> = () => AuthContext

export const useAuth: UseAuth = () => useContext(Context)
