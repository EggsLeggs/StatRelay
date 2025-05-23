import { z } from 'zod'

export const defaultGetTokenData = async (
  tokenEndpoint: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string,
  code: string,
  scopes: string[],
): Promise<{
  token_type: 'Bearer'
  access_token: string
  expires_in: number
  refresh_token: string
  scope: string
}> => {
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
          scopes.every((scope) => scopeArray.includes(scope)) &&
          scopeArray.length === scopes.length,
        { message: 'Scopes do not match' },
      ),
  })

  const tokenResponse = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  })
  const tokenData = await tokenResponse.json()
  if (TokenDataSchema.safeParse(tokenData).success === false) {
    throw new Error(`Invalid token data: ${JSON.stringify(tokenData)}`)
  }
  return tokenData
}
