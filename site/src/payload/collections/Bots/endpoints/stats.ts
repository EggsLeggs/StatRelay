import { Endpoint } from 'payload'

export const postStats: Endpoint = {
  path: '/:id/stats/',
  method: 'post',
  handler: async (req) => {
    const { id } = req.routeParams as { id: string }
    if (!id) {
      return new Response('No bot id provided', { status: 400 })
    }

    const { user } = req
    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    // Find the bot by its discord ID
    const bots = await req.payload.find({
      collection: 'bots',
      where: {
        discordId: {
          equals: id,
        },
      },
      limit: 1,
      user,
      overrideAccess: false,
    })
    if (!bots || !bots.docs.length) {
      return new Response('Bot not found', { status: 404 })
    }
    const bot = bots.docs[0]

    // TODO: Create a task for each stat type

    // Confirm the bot has submit the stats request
    return new Response('Stats queued successfully', { status: 200 })
  },
}
