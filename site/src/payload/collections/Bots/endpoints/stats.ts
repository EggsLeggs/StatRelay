import { serverEnv } from '@/env.server'
import { cloudTasksClient } from '@/payload/lib/cloudTasksClient'
import { Endpoint } from 'payload'
import { z } from 'zod'

export const postStats: Endpoint = {
  path: '/:id/stats',
  method: 'post',
  handler: async (req) => {
    // Extract the bot ID from the route parameters
    const { id } = req.routeParams as { id: string }
    if (!id) {
      console.error('📈 ⤳ ❌ Stats endpoint ~ No bot id provided')
      return new Response('No bot id provided', { status: 400 })
    }

    // TODO: swap this out for a auth token check in the future
    // Ensure the user is authenticated
    const { user } = req
    if (!user) {
      console.error('📈 ⤳ ❌ Stats endpoint ~ Unauthorized request')
      return new Response('Unauthorized', { status: 401 })
    }

    // Validate required fields in the request body
    if (!req.body || !req.json) {
      console.error('📈 ⤳ ❌ Stats endpoint ~ Invalid body provided')
      return new Response('Invalid request body', { status: 400 })
    }
    const schema = z.object({
      shardCount: z.number().optional(),
      guildCount: z.number(),
      userCount: z.number().optional(),
    })
    const result = schema.safeParse(await req.json())
    if (!result.success) {
      console.error('📈 ⤳ ❌ Stats endpoint ~ Invalid data format:', result.error)
      return new Response('Invalid data format', { status: 400 })
    }
    const { shardCount, guildCount, userCount } = result.data

    // Fetch the configuration of the bot
    const bot = await req.payload.findByID({
      collection: 'bots',
      id,
      depth: 2,
      user,
      overrideAccess: false,
    })
    if (!bot) {
      console.error('📈 ⤳ ❌ Stats endpoint ~ Bot not found:', id)
      return new Response('Bot not found', { status: 404 })
    }

    // Create cloud task for each connection
    const results = await Promise.all(
      (bot.connections || []).map(async (connection) => {
        // check if it has a connectionAuthToken
        if (!connection.connectionAuthToken) {
          console.error(
            '📈 ⤳ ❌ Stats endpoint ~ No connection auth token found for connection:',
            connection.id,
          )
          return {
            status: 400,
            message: `No connection auth token found for connection: ${connection.id}`,
          }
        }
        // - Get the headers needed (including auth token)
        if (typeof connection.supportedConnection === 'string') {
          console.error(
            '📈 ⤳ ❌ Stats endpoint ~ Unsupported connection type for connection:',
            connection.id,
          )
          return {
            status: 400,
            message: `Unsupported connection type for connection: ${connection.id}`,
          }
        }

        try {
          console.log('📈 ⤳ ℹ️ Stats endpoint ~ Creating task for connection:', connection.id)
          // Generate information needed by cloud function
          const headers: Record<string, string> = {}
          connection.supportedConnection.apiConfiguration.postStats.headers.forEach((header) => {
            headers[header.key] = header.value.replace(':token', connection.connectionAuthToken!)
          })

          // - Get the body which will end up being sent by the cloud function
          const body: Record<string, number> = {}

          connection.supportedConnection.apiConfiguration.postStats.bodyOptions.forEach(
            (option) => {
              let value: number | undefined
              switch (option.value) {
                case ':serverCount':
                  value = guildCount
                  break
                case ':shardCount':
                  value = shardCount || undefined
                  break
                case ':userCount':
                  value = userCount || undefined
                  break
                default:
                  throw new Error(`Unsupported body option value: ${option.value}`)
              }
              if (value !== undefined) {
                body[option.key] = value
              }
            },
          )

          // - Get the URL the cloud function will call
          const endpoint =
            connection.supportedConnection.apiConfiguration.postStats.endpoint.replace(
              ':bot_id',
              id,
            )
          const url = `${connection.supportedConnection.apiConfiguration.apiBaseUrl}${endpoint}`

          // - Create the data for the cloud function
          const cloudFunctionData = JSON.stringify({
            headers,
            body,
            url,
            connectionId: connection.id,
            payloadBotId: id,
          })

          // - Create the task
          const task = {
            httpRequest: {
              httpMethod: 'POST' as const,
              url: serverEnv.GCP_POST_STATS_CLOUD_FUNCTION_URL,
              headers: {
                'Content-Type': 'application/json',
              },
              body: Buffer.from(cloudFunctionData).toString('base64'),
              oidcToken: {
                serviceAccountEmail: serverEnv.GCP_FUNCTION_SERVICE_ACCOUNT_EMAIL,
                audience: serverEnv.GCP_POST_STATS_CLOUD_FUNCTION_URL,
              },
            },
          }
          const parent = cloudTasksClient.queuePath(
            serverEnv.GCP_PROJECT_ID,
            serverEnv.GCP_POST_STATS_CLOUD_TASKS_LOCATION,
            serverEnv.GCP_POST_STATS_CLOUD_TASKS_QUEUE_NAME,
          )
          const [response] = await cloudTasksClient.createTask({ task, parent })
          console.log(
            '📈 ⤳ ✅ Stats endpoint ~ Task created for connection:',
            connection.id,
            response.name,
          )
          return {
            status: 200,
            message: `Task created for connection: ${connection.id}`,
          }
        } catch (err) {
          const error = err instanceof Error ? err : new Error('Unknown error occurred')
          console.error('📈 ⤳ ❌ Stats endpoint ~ Error creating task:', error)
          return {
            status: 500,
            message: `Error creating task for connection ${connection.id}: ${error.message}`,
          }
        }
      }),
    )

    // Count successful and failed submissions
    const successful = results.filter((r) => r.status === 200).length
    const failed = results.filter((r) => r.status !== 200).length

    // Return summary of results
    return new Response(
      JSON.stringify({
        message: `Stats queued: ${successful} successful, ${failed} failed`,
        results,
      }),
      {
        status: failed > 0 ? 207 : 200,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  },
}
