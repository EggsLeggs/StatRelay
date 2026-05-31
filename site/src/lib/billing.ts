import type { Bot, User } from '@/payload/payload-types'

export const SERVER_COUNT_PAID_THRESHOLD = 200
/** @deprecated Use SERVER_COUNT_PAID_THRESHOLD */
export const USER_COUNT_PAID_THRESHOLD = SERVER_COUNT_PAID_THRESHOLD
export const FREE_MAX_ACTIVE_BOTS = 1
export const DEFAULT_MAX_BOTS = 100

export function getMaxBots(user: User): number {
  return user.maxBots ?? DEFAULT_MAX_BOTS
}

export type SubscriptionStatus =
  | 'none'
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'incomplete'

export type BillingSummary = {
  plan: 'free' | 'pro'
  subscriptionStatus: SubscriptionStatus
  subscriptionPeriodEnd: string | null
  subscriptionCancelAtPeriodEnd: boolean
  maxBots: number
  totalBots: number
  activeBots: number
  largeBots: Array<{ id: string; name: string | null | undefined; serverCount: number }>
  blockedLargeBots: Array<{ id: string; name: string | null | undefined; serverCount: number }>
  canAddBot: boolean
  freeActiveBotLimitReached: boolean
}

export function getSubscriptionStatus(user: User): SubscriptionStatus {
  return user.billing?.subscriptionStatus ?? 'none'
}

export function hasPaidSubscription(user: User): boolean {
  const status = getSubscriptionStatus(user)
  return status === 'active' || status === 'trialing'
}

export function botRequiresPaidPlan(serverCount: number | null | undefined): boolean {
  return typeof serverCount === 'number' && serverCount >= SERVER_COUNT_PAID_THRESHOLD
}

export function isBotActive(bot: Pick<Bot, 'active'>): boolean {
  return bot.active !== false
}

export function countActiveBots(bots: Pick<Bot, 'active'>[]): number {
  return bots.filter(isBotActive).length
}

export function canRelayStats(
  user: User,
  bot: Pick<Bot, 'active' | 'serverCount'>,
): { allowed: boolean; reason?: string } {
  if (!isBotActive(bot)) {
    return { allowed: false, reason: 'Bot is inactive.' }
  }

  if (botRequiresPaidPlan(bot.serverCount) && !hasPaidSubscription(user)) {
    return {
      allowed: false,
      reason: 'Bots with 200 or more servers require a StatRelay Pro subscription.',
    }
  }

  return { allowed: true }
}

export function canSetBotActive(
  user: User,
  ownerBots: Bot[],
  targetBotId: string | null,
  nextActive: boolean,
): { allowed: boolean; reason?: string } {
  if (!nextActive) {
    return { allowed: true }
  }

  if (hasPaidSubscription(user)) {
    return { allowed: true }
  }

  const otherActiveBots = ownerBots.filter(
    (bot) => (targetBotId === null || bot.id !== targetBotId) && isBotActive(bot),
  )

  if (otherActiveBots.length >= FREE_MAX_ACTIVE_BOTS) {
    return {
      allowed: false,
      reason: 'Free accounts can only have one active bot. Subscribe to StatRelay Pro to activate more.',
    }
  }

  return { allowed: true }
}

export function canCreateBot(user: User, ownerBotCount: number): { allowed: boolean; reason?: string } {
  const maxBots = getMaxBots(user)

  if (ownerBotCount >= maxBots) {
    return {
      allowed: false,
      reason: `You can manage up to ${maxBots} bots per account.`,
    }
  }

  return { allowed: true }
}

export function getBillingSummary(user: User, bots: Bot[]): BillingSummary {
  const subscriptionStatus = getSubscriptionStatus(user)
  const plan = hasPaidSubscription(user) ? 'pro' : 'free'
  const activeBots = countActiveBots(bots)
  const largeBots = bots
    .filter((bot) => botRequiresPaidPlan(bot.serverCount))
    .map((bot) => ({
      id: bot.id,
      name: bot.name,
      serverCount: bot.serverCount ?? 0,
    }))
  const blockedLargeBots = largeBots.filter(() => !hasPaidSubscription(user))
  const maxBots = getMaxBots(user)

  return {
    plan,
    subscriptionStatus,
    subscriptionPeriodEnd: user.billing?.subscriptionPeriodEnd ?? null,
    subscriptionCancelAtPeriodEnd: user.billing?.subscriptionCancelAtPeriodEnd === true,
    maxBots,
    totalBots: bots.length,
    activeBots,
    largeBots,
    blockedLargeBots,
    canAddBot: bots.length < maxBots,
    freeActiveBotLimitReached: !hasPaidSubscription(user) && activeBots >= FREE_MAX_ACTIVE_BOTS,
  }
}
