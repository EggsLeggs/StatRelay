export type RecentBot = {
  id: string
  name: string
  avatar: string | null
  accessedAt: number
}

const STORAGE_KEY = 'statrelay:recent-bots'
const MAX_RECENT_BOTS = 5
export const RECENT_BOTS_UPDATED_EVENT = 'statrelay:recent-bots-updated'

export function getRecentBots(): RecentBot[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as RecentBot[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function recordRecentBot(bot: Omit<RecentBot, 'accessedAt'>) {
  if (typeof window === 'undefined') return

  const existing = getRecentBots().filter((entry) => entry.id !== bot.id)
  const updated: RecentBot[] = [
    { ...bot, accessedAt: Date.now() },
    ...existing,
  ].slice(0, MAX_RECENT_BOTS)

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event(RECENT_BOTS_UPDATED_EVENT))
}

export function removeRecentBot(id: string) {
  if (typeof window === 'undefined') return

  const updated = getRecentBots().filter((entry) => entry.id !== id)
  if (updated.length === getRecentBots().length) return

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event(RECENT_BOTS_UPDATED_EVENT))
}
