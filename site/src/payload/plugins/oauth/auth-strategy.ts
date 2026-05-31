import { JWTPayload, jwtVerify } from 'jose'
import {
  AuthStrategy,
  AuthStrategyResult,
  CollectionSlug,
  TypedUser,
  parseCookies,
} from 'payload'
import { PluginTypes } from './types'

export const createAuthStrategy = (
  pluginOptions: PluginTypes,
  subFieldName: string,
): AuthStrategy => {
  const authStrategy: AuthStrategy = {
    name: pluginOptions.strategyName,
    authenticate: async ({ headers, payload }): Promise<AuthStrategyResult> => {
      try {
        const cookie = parseCookies(headers)
        const token = cookie.get(`${payload.config.cookiePrefix}-token`)
        if (!token) return { user: null }

        let jwtUser: JWTPayload | null = null
        try {
          const { payload: verifiedPayload } = await jwtVerify(
            token,
            new TextEncoder().encode(payload.secret),
            { algorithms: ['HS256'] },
          )
          jwtUser = verifiedPayload
        } catch (e: any) {
          if (
            e.code === 'ERR_JWT_EXPIRED' ||
            e.code === 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED'
          ) {
            return { user: null }
          }
          throw e
        }
        if (!jwtUser) return { user: null }

        // Find the user by email from the verified jwt token
        // coerce userCollection to CollectionSlug because it is already checked
        // in `modify-auth-collection.ts` that it is a valud collection slug
        const userCollection = ((typeof jwtUser.collection === 'string' && jwtUser.collection) ||
          pluginOptions.authCollection ||
          'users') as CollectionSlug
        let user: TypedUser | null = null

        if (pluginOptions.useEmailAsIdentity) {
          if (typeof jwtUser.email !== 'string') {
            payload.logger.warn('Using email as identity but no email is found in jwt token')
            return { user: null }
          }
          const usersQuery = await payload.find({
            collection: userCollection,
            where: { email: { equals: jwtUser.email } },
            overrideAccess: true,
          })
          if (usersQuery.docs.length === 0) {
            return { user: null }
          } else {
            user = usersQuery.docs[0] as unknown as TypedUser
          }
        } else {
          if (typeof jwtUser[subFieldName] !== 'string') {
            payload.logger.warn(
              `No ${subFieldName} found in jwt token. Make sure the jwt token contains the ${subFieldName} field`,
            )
            return { user: null }
          }
          const usersQuery = await payload.find({
            collection: userCollection,
            where: { [subFieldName]: { equals: jwtUser[subFieldName] } },
            overrideAccess: true,
          })
          if (usersQuery.docs.length === 0) {
            return { user: null }
          } else {
            user = usersQuery.docs[0] as unknown as TypedUser
          }
        }
        return {
          user: { ...user, collection: userCollection } as TypedUser,
        }
      } catch (e) {
        payload.logger.error(e)
        return { user: null }
      }
    },
  }
  return authStrategy
}
