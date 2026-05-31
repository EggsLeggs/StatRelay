// Get - Gets bot details from discord
// Post - Creates a new bot

import fetchWithCredentials from '@/payload/lib/fetchWithCredentials'
import { Endpoint, PayloadRequest } from 'payload'

const ALREADY_MANAGED_MESSAGE = 'You already manage this bot.'

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

function isValidDiscordBotId(id: string): boolean {
  return /^\d+$/.test(id)
}

async function findOwnedBot(req: PayloadRequest, discordBotId: string) {
  const { user } = req
  if (!user) return null

  const existing = await req.payload.find({
    collection: 'bots',
    where: {
      and: [{ botId: { equals: discordBotId } }, { owner: { equals: user.id } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  return existing.docs[0] ?? null
}

export const getNewBotInfo: Endpoint = {
  path: '/details/:id',
  method: 'get',
  handler: async (req) => {
    const { id } = req.routeParams as { id: string }
    if (!id) {
      return new Response('No bot id provided', { status: 400 })
    }

    if (!isValidDiscordBotId(id)) {
      return jsonResponse({ message: 'Invalid bot id' }, 400)
    }

    if (!req.user) {
      return jsonResponse({ message: 'Unauthorized' }, 401)
    }

    if (await findOwnedBot(req, id)) {
      return jsonResponse({ message: ALREADY_MANAGED_MESSAGE }, 409)
    }

    const botDetails = await fetchWithCredentials(
      `https://discord.com/api/v10/applications/${id}/rpc`,
      req,
    )
    const json = await botDetails.json()

    if (!botDetails.ok) {
      return new Response(JSON.stringify(json), {
        status: botDetails.status,
        headers: {
          'Content-Type': 'application/json',
        },
      })
    }

    return new Response(JSON.stringify(json), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  },
}

export const postNewBotInfo: Endpoint = {
  path: '/details/:id',
  method: 'post',
  handler: async (req) => {
    const { id } = req.routeParams as { id: string }
    if (!id) {
      return new Response('No bot id provided', { status: 400 })
    }

    if (!isValidDiscordBotId(id)) {
      return jsonResponse({ message: 'Invalid bot id' }, 400)
    }

    if (!req.user) {
      return jsonResponse({ message: 'Unauthorized' }, 401)
    }

    if (await findOwnedBot(req, id)) {
      return jsonResponse({ message: ALREADY_MANAGED_MESSAGE }, 409)
    }

    const botDetails = await fetchWithCredentials(
      `https://discord.com/api/v10/applications/${id}/rpc`,
      req,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )
    const json = await botDetails.json()

    if (!botDetails.ok) {
      return new Response(JSON.stringify(json), {
        status: botDetails.status,
        headers: {
          'Content-Type': 'application/json',
        },
      })
    }

    const bot = await req.payload.create({
      collection: 'bots',
      data: {
        botId: id,
        name: json.name,
        avatar: json.icon
          ? `https://cdn.discordapp.com/avatars/${json.id}/${json.icon}.png`
          : null,
      },
      req,
    })

    return jsonResponse({ id: bot.id }, 200)
  },
}
