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
  useEmailAsIdentity: true, // TODO: This should use sub but seems to break ATM
  serverURL: env.SITE_URL,
  clientId: env.DISCORD_CLIENT_ID,
  clientSecret: env.DISCORD_CLIENT_SECRET,
  authorizePath: '/oauth/discord',
  callbackPath: '/oauth/discord/callback',
  authCollection: 'users',
  tokenEndpoint: 'https://discord.com/api/oauth2/token',
  scopes: scopes,
  providerAuthorizationUrl: 'https://discord.com/oauth2/authorize',
  getUserInfo: async (accessToken: string, req: PayloadRequest) => {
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
  getTokenData: async (code: string, req: PayloadRequest) => {
    const redirectUri = `${env.SITE_URL}/api/users/oauth/discord/callback`
    const tokenData = await defaultGetTokenData(
      'https://discord.com/api/oauth2/token',
      env.DISCORD_CLIENT_ID,
      env.DISCORD_CLIENT_SECRET,
      redirectUri,
      code,
      scopes,
    )
    req.payload.logger.info(
      `Received token: token_type=${tokenData.token_type} scopes=${tokenData.scope}`,
    )

    return tokenData
  },
  successRedirect: (req: PayloadRequest, _accessToken?: string) => {
    const searchParams = req.query
    const state = typeof searchParams.state === 'string' && qs.parse(searchParams.state)
    if (state) {
      if (
        state.redirect &&
        isSafeRedirect(state.redirect as string, env.SITE_URL)
      ) {
        return state.redirect as string
      }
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
