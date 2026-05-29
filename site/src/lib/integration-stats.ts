import type { SupportedConnection } from '@/payload/payload-types'

export type StatField = ':serverCount' | ':shardCount' | ':userCount'

const STAT_LABELS: Record<StatField, string> = {
  ':serverCount': 'Server count',
  ':shardCount': 'Shard count',
  ':userCount': 'User count',
}

type BodyOption = {
  value?: StatField | null
}

export function getSupportedStatLabels(bodyOptions?: BodyOption[] | null): string[] {
  if (!bodyOptions?.length) return []

  const labels: string[] = []
  const seen = new Set<string>()

  for (const option of bodyOptions) {
    const value = option.value as StatField
    const label = STAT_LABELS[value]
    if (label && !seen.has(value)) {
      seen.add(value)
      labels.push(label)
    }
  }

  return labels
}

export function getIntegrationBodyOptions(
  integration:
    | Pick<SupportedConnection, 'apiConfiguration'>
    | SupportedConnection
    | { apiConfiguration?: SupportedConnection['apiConfiguration'] },
): BodyOption[] {
  return integration.apiConfiguration?.postStats?.bodyOptions ?? []
}
