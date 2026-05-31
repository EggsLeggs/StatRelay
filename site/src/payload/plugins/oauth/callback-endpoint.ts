import { SignJWT } from 'jose'
import { z } from 'zod'
import crypto from 'node:crypto'
import type {
  CollectionSlug,
  Endpoint,
  JsonObject,
  PaginatedDocs,
  PayloadHandler,
  PayloadRequest,
  RequestContext,
  TypeWithID,
  User,
} from 'payload'
import { generatePayloadCookie, getFieldsToSign } from 'payload'
import { defaultGetTokenData } from './default-get-token'
import { buildExpiredOAuthCsrfCookie, validateOAuthCsrf } from './security'
import type { PluginTypes } from './types'

export const createCallbackEndpoint = (pluginOptions: PluginTypes): Endpoint[] => {
  const handler: PayloadHandler = async (req) => {
    try {
      // Obtain code from either POST body or GET query parameters
      let code: string | undefined
      if (req.method === 'POST') {
        // Handle form data from POST request (used by Apple OAuth)
        const contentType = req.headers.get('content-type')
        if (contentType?.includes('application/x-www-form-urlencoded')) {
          const text = await (req as unknown as Request).text()
          const formData = new URLSearchParams(text)
          code = formData.get('code') || undefined
        }
      } else if (req.method === 'GET') {
        // Handle query parameters (used by Google OAuth)
        code =
          typeof req.query === 'object' && req.query
            ? (req.query as { code?: string }).code
            : undefined
      }
      if (typeof code !== 'string') {
        throw new Error(
          `Code not found in ${req.method === 'POST' ? 'body' : 'query'}: ${
            req.method === 'POST' ? 'form-data' : JSON.stringify(req.query)
          }`,
        )
      }

      if (!validateOAuthCsrf(req)) {
        throw new Error('Invalid OAuth CSRF token')
      }

      // /////////////////////////////////////
      // shorthands
      // /////////////////////////////////////
      const subFieldName = pluginOptions.subFieldName || 'sub'
      const accessTokenFieldName = pluginOptions.accessTokenFieldName || 'access_token'
      const accessTokenExpiryDateFieldName =
        pluginOptions.accessTokenExpiryDateFieldName || 'access_token_expiry_date'
      const refreshTokenFieldName = pluginOptions.refreshTokenFieldName || 'refresh_token'
      const authCollection = (pluginOptions.authCollection || 'users') as CollectionSlug
      const collectionConfig = req.payload.collections[authCollection].config
      const payloadConfig = req.payload.config
      const callbackPath = pluginOptions.callbackPath || '/oauth/callback'
      const redirectUri = `${pluginOptions.serverURL}/api/${authCollection}${callbackPath}`
      const useEmailAsIdentity = pluginOptions.useEmailAsIdentity ?? false
      const excludeEmailFromJwtToken =
        (!useEmailAsIdentity && !pluginOptions.overrideIncludeEmail) ||
        pluginOptions.excludeEmailFromJwtToken ||
        false

      // /////////////////////////////////////
      // beforeOperation - Collection
      // /////////////////////////////////////
      // Not implemented - reserved for future use

      // /////////////////////////////////////
      // obtain access token or id_token
      // /////////////////////////////////////

      const TokenDataSchema = z.object({
        token_type: z.literal('Bearer'),
        access_token: z.string(),
        expires_in: z.number(),
        refresh_token: z.string(),
        scope: z
          .string()
          .transform((scopeString) => scopeString.split(' '))
          .refine(
            (scopeArray) =>
              pluginOptions.scopes.every((scope) => scopeArray.includes(scope)) &&
              scopeArray.length === pluginOptions.scopes.length,
            { message: 'Scopes do not match' },
          ),
      })

      let tokenData: Omit<z.infer<typeof TokenDataSchema>, 'scope'> & { scope: string }

      if (pluginOptions.getTokenData) {
        tokenData = await pluginOptions.getTokenData(code, req)
      } else {
        tokenData = await defaultGetTokenData(
          pluginOptions.tokenEndpoint,
          pluginOptions.clientId,
          pluginOptions.clientSecret,
          redirectUri,
          code,
          pluginOptions.scopes,
        )
      }

      if (TokenDataSchema.safeParse(tokenData).success === false) {
        throw new Error(`Invalid token data: ${JSON.stringify(tokenData)}`)
      }

      // /////////////////////////////////////
      // get user info
      // /////////////////////////////////////
      const userInfo = await pluginOptions.getUserInfo(tokenData.access_token, req)

      // /////////////////////////////////////
      // Add in access token and expiry date
      // /////////////////////////////////////
      userInfo[accessTokenFieldName] = tokenData.access_token
      userInfo[accessTokenExpiryDateFieldName] = new Date(
        Date.now() + tokenData.expires_in * 1000,
      ).toISOString()
      userInfo[refreshTokenFieldName] = tokenData.refresh_token

      // /////////////////////////////////////
      // ensure user exists
      // /////////////////////////////////////
      let existingUser: PaginatedDocs<JsonObject & TypeWithID>
      if (useEmailAsIdentity) {
        // Use email as the unique identifier
        existingUser = await req.payload.find({
          req,
          collection: authCollection,
          where: { email: { equals: userInfo.email } },
          showHiddenFields: true,
          limit: 1,
        })
      } else {
        // Use provider's sub field as the unique identifier
        existingUser = await req.payload.find({
          req,
          collection: authCollection,
          where: { [subFieldName]: { equals: userInfo[subFieldName] } },
          showHiddenFields: true,
          limit: 1,
        })
      }

      let user = existingUser.docs[0] as User
      if (!user) {
        // Create new user if they don't exist
        // Generate secure random password for OAuth users
        userInfo.password = crypto.randomBytes(32).toString('hex')
        userInfo.collection = authCollection
        const result = await req.payload.create({
          req,
          collection: authCollection,
          data: userInfo,
          showHiddenFields: true,
          overrideAccess: true,
        })
        user = result as unknown as User
      } else {
        // Update existing user with latest info from provider
        userInfo.collection = authCollection
        const result = await req.payload.update({
          req,
          collection: authCollection,
          id: user.id,
          data: userInfo,
          showHiddenFields: true,
          overrideAccess: true,
        })
        user = result as unknown as User
      }

      // /////////////////////////////////////
      // beforeLogin - Collection
      // /////////////////////////////////////
      await collectionConfig.hooks.beforeLogin.reduce(async (priorHook, hook) => {
        await priorHook

        const hookResult = await hook({
          collection: collectionConfig,
          context: req.context || ({} as RequestContext),
          req,
          user,
        })

        if (hookResult) {
          user = hookResult as User
        }
      }, Promise.resolve())

      // /////////////////////////////////////
      // login - OAuth2
      // /////////////////////////////////////
      const fieldsToSign = {
        ...getFieldsToSign({
          collectionConfig,
          email: excludeEmailFromJwtToken ? '' : user.email || '',
          user: user as PayloadRequest['user'],
        }),
        sub: user[subFieldName],
      }

      const jwtToken = await new SignJWT(fieldsToSign)
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime(`${collectionConfig.auth.tokenExpiration} secs`)
        .sign(new TextEncoder().encode(req.payload.secret))
      req.user = user as PayloadRequest['user']

      // /////////////////////////////////////
      // afterLogin - Collection
      // /////////////////////////////////////
      await collectionConfig.hooks.afterLogin.reduce(async (priorHook, hook) => {
        await priorHook

        const hookResult = await hook({
          collection: collectionConfig,
          context: req.context || ({} as RequestContext),
          req,
          token: jwtToken,
          user,
        })

        if (hookResult) {
          user = hookResult as User
        }
      }, Promise.resolve())

      // /////////////////////////////////////
      // afterRead - Fields
      // /////////////////////////////////////
      // Not implemented - reserved for future use

      // /////////////////////////////////////
      // generate and set cookie
      // /////////////////////////////////////
      const cookie = generatePayloadCookie({
        collectionAuthConfig: collectionConfig.auth,
        cookiePrefix: payloadConfig.cookiePrefix,
        token: jwtToken,
      })

      // /////////////////////////////////////
      // success redirect
      // /////////////////////////////////////
      const responseHeaders = new Headers()
      responseHeaders.append('Set-Cookie', cookie)
      responseHeaders.append('Set-Cookie', buildExpiredOAuthCsrfCookie(pluginOptions.serverURL))
      responseHeaders.set('Location', await pluginOptions.successRedirect(req, jwtToken))

      return new Response(null, {
        headers: responseHeaders,
        status: 302,
      })
    } catch (error) {
      // /////////////////////////////////////
      // failure redirect
      // /////////////////////////////////////
      const responseHeaders = new Headers()
      responseHeaders.append('Set-Cookie', buildExpiredOAuthCsrfCookie(pluginOptions.serverURL))
      responseHeaders.set('Location', await pluginOptions.failureRedirect(req, error))

      return new Response(null, {
        headers: responseHeaders,
        status: 302,
      })
    }
  }

  const path = pluginOptions.callbackPath || '/oauth/callback'

  return [
    { method: 'get', path, handler },
    { method: 'post', path, handler },
  ]
}
