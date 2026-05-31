export type RecentBot = {
  id: string
  name: string
  avatar: string | null
  accessedAt: number
}

export const MAX_RECENT_BOTS = 5

export function normalizeRecentBots(value: unknown): RecentBot[] {
  if (!Array.isArray(value)) return []

  return value
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null
      const bot = entry as Partial<RecentBot>
      if (typeof bot.id !== 'string' || typeof bot.name !== 'string') return null
      if (typeof bot.accessedAt !== 'number') return null

      return {
        id: bot.id,
        name: bot.name,
        avatar: typeof bot.avatar === 'string' ? bot.avatar : null,
        accessedAt: bot.accessedAt,
      }
    })
    .filter((entry): entry is RecentBot => entry !== null)
    .slice(0, MAX_RECENT_BOTS)
}

export function upsertRecentBot(
  bots: RecentBot[],
  bot: Omit<RecentBot, 'accessedAt'>,
): RecentBot[] {
  const existing = bots.filter((entry) => entry.id !== bot.id)
  return [{ ...bot, accessedAt: Date.now() }, ...existing].slice(0, MAX_RECENT_BOTS)
}

export function removeRecentBotFromList(bots: RecentBot[], id: string): RecentBot[] {
  return bots.filter((entry) => entry.id !== id)
}

export function recentBotsAreEqual(a: RecentBot[], b: RecentBot[]): boolean {
  if (a.length !== b.length) return false
  return a.every(
    (entry, index) =>
      entry.id === b[index]?.id &&
      entry.name === b[index]?.name &&
      entry.avatar === b[index]?.avatar &&
      entry.accessedAt === b[index]?.accessedAt,
  )
}
