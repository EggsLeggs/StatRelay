/** Public marketing / footer links. */
export const siteLinks = {
  github: 'https://github.com/EggsLeggs/StatRelay',
  discord:
    process.env.NEXT_PUBLIC_DISCORD_COMMUNITY_URL ?? 'https://discord.thinkhuman.dev',
  thinkHuman: process.env.NEXT_PUBLIC_THINKHUMAN_URL ?? 'https://thinkhuman.dev',
  gatekeeper: 'https://gatekeeperbot.net',
} as const
