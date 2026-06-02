import { PayloadRequest } from 'payload'
import { OAuth2Plugin } from './plugin'
import { defaultGetTokenData } from './default-get-token'
import { env } from '@/env'
import qs from 'qs'
import { isSafeRedirect } from './security'

const scopes = [
  'email',
  'identify',
  'applications.entitlements',
  'connections',
  'applications.builds.read',
]

////////////////////////////////////////////////////////////////////////////////
// Discord OAuth
////////////////////////////////////////////////////////////////////////////////
export const discordOAuth = OAuth2Plugin({
  enabled: true,
  strategyName: 'discord',
  useEmailAsIdentity: false,
  overrideIncludeEmail: true,
  excludeEmailFromJwtToken: false,
  serverURL: env.SITE_URL,
  clientId: env.DISCORD_CLIENT_ID,
  clientSecret: env.DISCORD_CLIENT_SECRET,
  authorizePath: '/oauth/discord',
  callbackPath: '/oauth/discord/callback',
  authCollection: 'users',
  tokenEndpoint: 'https://discord.com/api/oauth2/token',
  scopes: scopes,
  subFieldName: 'sub',
  providerAuthorizationUrl: 'https://discord.com/oauth2/authorize',
  getUserInfo: async (accessToken: string, _req: PayloadRequest) => {
    const response = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    const user = await response.json()
    const avatar = await `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
    return { email: user.email, name: user.username, sub: user.id, avatar: avatar }
  },
  /**
   * This param is optional to demonstrate how to customize your own
   * `getToken` function (i.e. add hooks to run after getting the token)
   * Leave this blank should you wish to use the default getToken function
   */
  getTokenData: async (code: string, _req: PayloadRequest) => {
    const redirectUri = `${env.SITE_URL}/api/users/oauth/discord/callback`
    return defaultGetTokenData(
      'https://discord.com/api/oauth2/token',
      env.DISCORD_CLIENT_ID,
      env.DISCORD_CLIENT_SECRET,
      redirectUri,
      code,
      scopes,
    )
  },
  successRedirect: (req: PayloadRequest, _accessToken?: string) => {
    const searchParams = req.query
    const state = typeof searchParams.state === 'string' && qs.parse(searchParams.state)
    if (state) {
      if (state.adminPanel === 'true') {
        return '/auth/complete?next=/admin'
      }
      if (state.redirect && isSafeRedirect(state.redirect as string, env.SITE_URL)) {
        return `/auth/complete?next=${encodeURIComponent(state.redirect as string)}`
      }
    }
    return '/auth/complete'
  },
  failureRedirect: (req, err) => {
    req.payload.logger.error(err)
    const searchParams = req.query
    const state = typeof searchParams.state === 'string' && qs.parse(searchParams.state)
    if (state && state.adminPanel === 'true') return '/admin'
    return '/login'
  },
})
