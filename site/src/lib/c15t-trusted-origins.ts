/** Comma-split logic for c15t `trustedOrigins`. */
export function parseC15tTrustedOrigins(
  trustedOriginsEnv: string | undefined,
  fallbackOrigin: string,
): string[] {
  const effective =
    trustedOriginsEnv != null && trustedOriginsEnv.trim() !== ''
      ? trustedOriginsEnv
      : fallbackOrigin
  return effective
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}
