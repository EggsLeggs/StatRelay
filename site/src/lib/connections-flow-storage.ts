export type FlowLayoutPosition = {
  id: string
  x: number
  y: number
}

const storageKey = (botId: string) => `statrelay:connections-flow-layout:${botId}`

function isLayoutSane(positions: FlowLayoutPosition[]): boolean {
  return positions.every(
    (p) =>
      typeof p.id === 'string' &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      p.x >= -200 &&
      p.x <= 2400 &&
      p.y >= -200 &&
      p.y <= 2400,
  )
}

export function getFlowLayout(botId: string): FlowLayoutPosition[] | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(storageKey(botId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as FlowLayoutPosition[]
    if (!Array.isArray(parsed) || !isLayoutSane(parsed)) {
      localStorage.removeItem(storageKey(botId))
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveFlowLayout(botId: string, positions: FlowLayoutPosition[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(storageKey(botId), JSON.stringify(positions))
  } catch {
    // ignore quota errors
  }
}

export function clearFlowLayout(botId: string) {
  if (typeof window === 'undefined') return
  localStorage.removeItem(storageKey(botId))
}
