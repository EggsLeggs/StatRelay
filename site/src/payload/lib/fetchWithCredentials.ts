import { env } from '@/env'
import { logoutOperation, PayloadRequest } from 'payload'

const fetchWithCredentials = async (
  path: string,
  req: PayloadRequest,
  options: RequestInit = {},
) => {
  if (!req.user) {
    throw new Error('User is not authenticated')
  }

  // Payload strips hidden fields (access_token, refresh_token, access_token_expiry_date)
  // from req.user after auth strategy runs. Load them directly from DB here.
  const user = await req.payload.findByID({
    collection: 'users',
    id: req.user.id,
    showHiddenFields: true,
    overrideAccess: true,
    req,
  }) as typeof req.user

  const isTokenExpired = () => {
    if (!user.access_token_expiry_date) return true
    return new Date(user.access_token_expiry_date as string).getTime() < Date.now()
  }

  const refreshAccessToken = async () => {
    if (!user.refresh_token) {
      await logoutOperation({
        collection: req.payload.collections.users,
        req,
      })
      throw new Error('No refresh token found — user logged out')
    }
    const refreshResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        refresh_token: user.refresh_token as string,
        grant_type: 'refresh_token',
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
      }),
    })

    if (!refreshResponse.ok) {
      await logoutOperation({
        collection: req.payload.collections.users,
        req,
      })
      throw new Error('Failed to refresh access token')
    }

    const newTokens = await refreshResponse.json()
    user.access_token = newTokens.access_token
    user.access_token_expiry_date = new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
    user.refresh_token = newTokens.refresh_token
    await req.payload.update({
      collection: 'users',
      id: user.id,
      req,
      overrideAccess: true,
      data: {
        access_token: user.access_token,
        access_token_expiry_date: user.access_token_expiry_date,
        refresh_token: user.refresh_token,
      },
    })
  }

  if (isTokenExpired()) {
    await refreshAccessToken()
  }

  const makeRequest = async () => {
    const response = await fetch(path, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${user.access_token}`,
      },
    })
    if (response.status === 401) {
      await refreshAccessToken()
      return fetch(path, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${user.access_token}`,
        },
      })
    }
    return response
  }

  return makeRequest()
}

export default fetchWithCredentials
