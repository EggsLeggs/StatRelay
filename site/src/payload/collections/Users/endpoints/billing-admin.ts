import type { Endpoint, PayloadRequest } from 'payload'

import {
  cancelUserSubscription,
  generateUserCoupon,
  unlinkStripeCustomer,
  type CouponDuration,
} from '@/lib/stripe-admin-billing'
import { isAdminUser } from '@/payload/access/isAdmin'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

function requireAdmin(req: PayloadRequest) {
  if (!req.user || !isAdminUser(req.user)) {
    return jsonResponse({ message: 'Unauthorized' }, 401)
  }

  return null
}

function getUserId(req: PayloadRequest): string | null {
  const { id } = req.routeParams as { id?: string }
  return id ?? null
}

async function readJsonBody<T>(req: PayloadRequest): Promise<T | null> {
  if (!req.json) {
    return null
  }

  try {
    return (await req.json()) as T
  } catch {
    return null
  }
}

export const cancelUserSubscriptionEndpoint: Endpoint = {
  path: '/billing-admin/:id/cancel-subscription',
  method: 'post',
  handler: async (req) => {
    const unauthorized = requireAdmin(req)
    if (unauthorized) {
      return unauthorized
    }

    const userId = getUserId(req)
    if (!userId) {
      return jsonResponse({ message: 'User id is required.' }, 400)
    }

    const body = await readJsonBody<{ immediate?: boolean }>(req)

    try {
      const user = await cancelUserSubscription(req.payload, userId, {
        immediate: body?.immediate === true,
      })

      return jsonResponse({ user })
    } catch (error) {
      return jsonResponse(
        {
          message: error instanceof Error ? error.message : 'Failed to cancel subscription.',
        },
        400,
      )
    }
  },
}

export const unlinkStripeCustomerEndpoint: Endpoint = {
  path: '/billing-admin/:id/unlink-customer',
  method: 'post',
  handler: async (req) => {
    const unauthorized = requireAdmin(req)
    if (unauthorized) {
      return unauthorized
    }

    const userId = getUserId(req)
    if (!userId) {
      return jsonResponse({ message: 'User id is required.' }, 400)
    }

    try {
      const user = await unlinkStripeCustomer(req.payload, userId)
      return jsonResponse({ user })
    } catch (error) {
      return jsonResponse(
        {
          message: error instanceof Error ? error.message : 'Failed to unlink Stripe customer.',
        },
        400,
      )
    }
  },
}

export const generateUserCouponEndpoint: Endpoint = {
  path: '/billing-admin/:id/generate-coupon',
  method: 'post',
  handler: async (req) => {
    const unauthorized = requireAdmin(req)
    if (unauthorized) {
      return unauthorized
    }

    const userId = getUserId(req)
    if (!userId) {
      return jsonResponse({ message: 'User id is required.' }, 400)
    }

    const body = await readJsonBody<{
      percentOff?: number
      duration?: CouponDuration
      years?: number
    }>(req)

    if (typeof body?.percentOff !== 'number' || !body.duration) {
      return jsonResponse({ message: 'percentOff and duration are required.' }, 400)
    }

    try {
      const result = await generateUserCoupon(req.payload, userId, {
        percentOff: body.percentOff,
        duration: body.duration,
        years: body.years,
      })

      return jsonResponse(result)
    } catch (error) {
      return jsonResponse(
        {
          message: error instanceof Error ? error.message : 'Failed to generate coupon.',
        },
        400,
      )
    }
  },
}
