import { serverEnv } from '@/env.server'
import 'server-only'

import Stripe from 'stripe'

export const stripe = new Stripe(serverEnv.STRIPE_SECRET_KEY, {})
