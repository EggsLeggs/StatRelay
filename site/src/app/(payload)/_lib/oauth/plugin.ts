import type { Plugin } from 'payload'
import { modifyAuthCollection } from './modify-auth-collection'
import type { PluginTypes } from './types'

export const OAuth2Plugin =
  (pluginOptions: PluginTypes): Plugin =>
  (incomingConfig) => {
    const config = { ...incomingConfig }

    if (pluginOptions.enabled === false) {
      return config
    }

    // /////////////////////////////////////
    // Modify auth collection
    // /////////////////////////////////////
    const authCollectionSlug = pluginOptions.authCollection || 'users'
    const fieldNames = {
      sub: pluginOptions.subFieldName || 'sub',
      accessToken: pluginOptions.accessTokenFieldName || 'access_token',
      accessTokenExpiryDate:
        pluginOptions.accessTokenExpiryDateFieldName || 'access_token_expiry_date',
      refreshToken: pluginOptions.refreshTokenFieldName || 'refresh_token',
    }
    const authCollection = config.collections?.find(
      (collection) => collection.slug === authCollectionSlug,
    )
    if (!authCollection) {
      throw new Error(`The collection with the slug "${authCollectionSlug}" was not found.`)
    }
    const modifiedAuthCollection = modifyAuthCollection(pluginOptions, authCollection, fieldNames)

    config.collections = [
      ...(config.collections?.filter((collection) => collection.slug !== authCollectionSlug) || []),
      modifiedAuthCollection,
    ]

    return config
  }
