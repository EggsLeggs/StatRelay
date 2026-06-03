import { buildFlowGraph, getDefaultPositions } from '@/lib/connections-flow-layout'
import { homeHeroAssets } from '@/lib/home-hero-assets'

const DEMO_CONNECTIONS = [
  {
    id: 'topgg',
    displayName: homeHeroAssets.connections.topgg.displayName,
    logoBackgroundColor: homeHeroAssets.connections.topgg.logoBackgroundColor,
    logo: homeHeroAssets.connections.topgg.logoSrc,
    enabled: false,
    configured: true,
    relaying: false,
    lastRelayAt: null,
  },
  {
    id: 'discordbots',
    displayName: homeHeroAssets.connections.discordbots.displayName,
    logoBackgroundColor: homeHeroAssets.connections.discordbots.logoBackgroundColor,
    logo: homeHeroAssets.connections.discordbots.logoSrc,
    enabled: true,
    configured: true,
    relaying: true,
    lastRelayAt: new Date(Date.now() - 7 * 60 * 1000).toISOString(),
  },
] as const

export function buildHomeHeroFlowGraph() {
  return buildFlowGraph({
    bot: {
      name: homeHeroAssets.bot.name,
      botId: homeHeroAssets.bot.botId,
      internalId: 'demo-bot-internal',
      avatar: homeHeroAssets.bot.avatar,
    },
    statRelay: {
      active: true,
      internalId: 'demo-relay-internal',
    },
    connections: DEMO_CONNECTIONS.map((c) => ({ ...c })),
    savedLayout: getDefaultPositions(DEMO_CONNECTIONS.length),
    onAddConnection: () => {},
    animationsEnabled: true,
  })
}
