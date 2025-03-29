import { PayloadRequest } from 'payload'
import { OAuth2Plugin } from './plugin'
import { defaultGetToken } from './default-get-token'
import { env } from '@/env'
import qs from 'qs'

////////////////////////////////////////////////////////////////////////////////
// Discord OAuth
////////////////////////////////////////////////////////////////////////////////
export const discordOAuth = OAuth2Plugin({
  enabled: true,
  strategyName: 'discord',
  useEmailAsIdentity: true,
  serverURL: env.NEXT_PUBLIC_URL,
  clientId: env.DISCORD_CLIENT_ID,
  clientSecret: env.DISCORD_CLIENT_SECRET,
  authorizePath: '/oauth/discord',
  callbackPath: '/oauth/discord/callback',
  authCollection: 'users',
  tokenEndpoint: 'https://discord.com/api/oauth2/token',
  scopes: ['email', 'identify'],
  providerAuthorizationUrl: 'https://discord.com/oauth2/authorize',
  getUserInfo: async (accessToken: string, req: PayloadRequest) => {
    const response = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    const user = await response.json()
    return { email: user.email, name: user.username, sub: user.id }
  },
  /**
   * This param is optional to demonstrate how to customize your own
   * `getToken` function (i.e. add hooks to run after getting the token)
   * Leave this blank should you wish to use the default getToken function
   */
  getToken: async (code: string, req: PayloadRequest) => {
    const redirectUri = `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/users/oauth/discord/callback`
    const token = await defaultGetToken(
      'https://discord.com/api/oauth2/token',
      process.env.DISCORD_CLIENT_ID || '',
      process.env.DISCORD_CLIENT_SECRET || '',
      redirectUri,
      code,
    )
    ////////////////////////////////////////////////////////////////////////////
    // Consider this section afterToken hook
    ////////////////////////////////////////////////////////////////////////////
    req.payload.logger.info('Received token: ${token} 👀')
    if (req.user) {
      req.payload.update({
        collection: 'users',
        id: req.user.id,
        data: {},
      })
    }

    return token
  },
  successRedirect: (req: PayloadRequest, accessToken?: string) => {
    const searchParams = req.query
    const state = typeof searchParams.state === 'string' && qs.parse(searchParams.state)
    if (state) {
      if (state.redirect) return state.redirect as string
      if (state.adminPanel === 'true') return '/admin'
    }
    return '/dashboard'
  },
  failureRedirect: (req, err) => {
    req.payload.logger.error(err)
    const searchParams = req.query
    const state = typeof searchParams.state === 'string' && qs.parse(searchParams.state)
    if (state && state.adminPanel === 'true') return '/admin'
    return '/login'
  },
})
