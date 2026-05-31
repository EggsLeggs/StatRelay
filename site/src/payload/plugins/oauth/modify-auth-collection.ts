import { AuthStrategy, type CollectionConfig } from 'payload'
import { createAuthStrategy } from './auth-strategy'
import { createAuthorizeEndpoint } from './authorize-endpoint'
import { createCallbackEndpoint } from './callback-endpoint'
import { canAccessOwnOAuthField } from './oauth-field-access'
import { PluginTypes } from './types'

export const modifyAuthCollection = (
  pluginOptions: PluginTypes,
  existingCollectionConfig: CollectionConfig,
  fieldNames: {
    sub: string
    accessToken: string
    accessTokenExpiryDate: string
    refreshToken: string
  },
): CollectionConfig => {
  // /////////////////////////////////////
  // modify fields
  // /////////////////////////////////////

  // add sub fields
  const fields = existingCollectionConfig.fields || []
  const existingSubField = fields.find((field) => 'name' in field && field.name === fieldNames.sub)
  if (!existingSubField) {
    fields.push({
      name: fieldNames.sub,
      type: 'text',
      index: true,
      access: {
        read: canAccessOwnOAuthField,
        create: () => true,
        update: () => false,
      },
    })
  }

  // add access token field
  const existingAccessTokenField = fields.find(
    (field) => 'name' in field && field.name === fieldNames.accessToken,
  )
  if (!existingAccessTokenField) {
    fields.push({
      name: fieldNames.accessToken,
      type: 'text',
      index: true,
      hidden: true,
      access: {
        read: canAccessOwnOAuthField,
        create: () => true,
        update: () => false,
      },
    })
  }

  // add access token expiry date field
  const existingAccessTokenExpiryDateField = fields.find(
    (field) => 'name' in field && field.name === fieldNames.accessTokenExpiryDate,
  )
  if (!existingAccessTokenExpiryDateField) {
    fields.push({
      name: fieldNames.accessTokenExpiryDate,
      type: 'date',
      index: true,
      hidden: true,
      access: {
        read: canAccessOwnOAuthField,
        create: () => true,
        update: () => false,
      },
    })
  }

  // add refresh token field
  const existingRefreshTokenField = fields.find(
    (field) => 'name' in field && field.name === fieldNames.refreshToken,
  )
  if (!existingRefreshTokenField) {
    fields.push({
      name: fieldNames.refreshToken,
      type: 'text',
      index: true,
      hidden: true,
      access: {
        read: () => false,
        create: () => true,
        update: () => false,
      },
    })
  }

  // add email field if disableLocalStrategy is set
  // and we don't have an email field
  if (
    typeof existingCollectionConfig.auth !== 'boolean' &&
    existingCollectionConfig.auth !== undefined &&
    existingCollectionConfig.auth.disableLocalStrategy === true &&
    (pluginOptions.useEmailAsIdentity === true || pluginOptions.overrideIncludeEmail === true) &&
    fields.every((field: any) => field.name !== 'email')
  ) {
    const existingEmailField = fields.find((field) => 'name' in field && field.name === 'email')
    if (!existingEmailField) {
      fields.push({
        name: 'email',
        type: 'email',
        required: true,
        unique: pluginOptions.useEmailAsIdentity === true,
        index: true,
        access: {
          read: canAccessOwnOAuthField,
          update: () => false,
        },
      })
    }
  }

  // /////////////////////////////////////
  // modify strategies
  // /////////////////////////////////////

  const authStrategy = createAuthStrategy(pluginOptions, fieldNames.sub)
  let strategies: AuthStrategy[] = []
  if (
    typeof existingCollectionConfig.auth === 'boolean' ||
    existingCollectionConfig.auth === undefined
  ) {
    strategies = []
  } else if (Array.isArray(existingCollectionConfig.auth.strategies)) {
    strategies = existingCollectionConfig.auth.strategies || []
  }
  strategies.push(authStrategy)

  // /////////////////////////////////////
  // modify endpoints
  // /////////////////////////////////////
  const endpoints = existingCollectionConfig.endpoints || []
  endpoints.push(createAuthorizeEndpoint(pluginOptions))
  endpoints.push(...createCallbackEndpoint(pluginOptions))

  return {
    ...existingCollectionConfig,
    fields,
    endpoints,
    auth: {
      ...(typeof existingCollectionConfig.auth === 'object' &&
      existingCollectionConfig.auth !== null
        ? existingCollectionConfig.auth
        : {}),
      strategies,
    },
  }
}
