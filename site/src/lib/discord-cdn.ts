/** CDN URL for a Discord application (bot) icon from the RPC/application `icon` hash. */
export function discordAppIconUrl(
  applicationId: string,
  iconHash: string | null | undefined,
): string | null {
  if (!iconHash) return null
  const ext = iconHash.startsWith('a_') ? 'gif' : 'png'
  return `https://cdn.discordapp.com/app-icons/${applicationId}/${iconHash}.${ext}`
}
