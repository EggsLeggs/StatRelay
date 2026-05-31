import crypto from 'crypto'
import type { Endpoint } from 'payload'
import type { PluginTypes } from './types'
import {
  buildOAuthCsrfCookie,
  buildOAuthStateWithCsrf,
  createOAuthCsrfToken,
} from './security'

export const createAuthorizeEndpoint = (pluginOptions: PluginTypes): Endpoint => ({
  method: 'get',
  path: pluginOptions.authorizePath || '/oauth/authorize',
  handler: async (req) => {
    const clientId = pluginOptions.clientId
    const authCollection = pluginOptions.authCollection || 'users'
    const callbackPath = pluginOptions.callbackPath || '/oauth/callback'
    const redirectUri = `${pluginOptions.serverURL}/api/${authCollection}${callbackPath}`

    const scope = pluginOptions.scopes.join(' ')
    const responseType = 'code'
    const accessType = 'offline'

    // Create a URL object and set search parameters
    const url = new URL(pluginOptions.providerAuthorizationUrl)
    url.searchParams.append('client_id', clientId)
    url.searchParams.append('redirect_uri', redirectUri)
    url.searchParams.append('scope', scope)
    url.searchParams.append('response_type', responseType)
    url.searchParams.append('access_type', accessType)

    const csrfToken = createOAuthCsrfToken()
    const existingState = req.searchParams?.get('state') ?? undefined
    url.searchParams.set('state', buildOAuthStateWithCsrf(existingState, csrfToken))

    if (pluginOptions.prompt) {
      url.searchParams.append('prompt', pluginOptions.prompt)
    }
    if (pluginOptions.responseMode) {
      url.searchParams.append('response_mode', pluginOptions.responseMode)
    }
    if (pluginOptions.authType) {
      url.searchParams.append('auth_type', pluginOptions.authType)
    }

    url.searchParams.append('nonce', crypto.randomBytes(16).toString('hex'))

    return new Response(null, {
      status: 302,
      headers: {
        Location: url.toString(),
        'Set-Cookie': buildOAuthCsrfCookie(csrfToken, pluginOptions.serverURL),
      },
    })
  },
})
