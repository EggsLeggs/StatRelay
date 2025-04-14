// Get - Gets bot details from discord
// Post - Creates a new bot

import fetchWithCredentials from '@/app/(payload)/_lib/fetchWithCredentials'
import { withCors } from '@/app/(payload)/_lib/withCors'
import { Endpoint } from 'payload'

export const getNewBotInfo: Endpoint = {
  path: '/details/:id',
  method: 'get',
  handler: withCors(async (req) => {
    const { id } = req.routeParams as { id: string }
    if (!id) {
      return new Response('No bot id provided', { status: 400 })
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
  }),
}

export const postNewBotInfo: Endpoint = {
  path: '/details/:id',
  method: 'post',
  handler: withCors(async (req) => {
    // TODO: Make sure you can't do this without being logged in
    const { id } = req.routeParams as { id: string }
    if (!id) {
      return new Response('No bot id provided', { status: 400 })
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

    req.payload.create({
      collection: 'bots',
      data: {
        botId: id,
        name: json.name,
        avatar: `https://cdn.discordapp.com/avatars/${json.id}/${json.icon}.png`,
      },
      req,
    })

    return new Response(JSON.stringify(json), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }),
}
