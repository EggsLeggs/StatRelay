import { Media } from '@/components/media/media'
import { cn } from '@/lib/utils'
import type { SupportedConnection } from '@/payload/payload-types'

type Props = {
  name: string
  branding?: SupportedConnection['branding'] | null
  className?: string
}

export function IntegrationBrandIcon({ name, branding, className }: Props) {
  if (!branding) {
    return (
      <span
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-semibold uppercase text-muted-foreground',
          className,
        )}
        aria-hidden
      >
        {name.slice(0, 1)}
      </span>
    )
  }

  return (
    <div
      className={cn(
        'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md',
        className,
      )}
      style={{ backgroundColor: branding.logoBackgroundColor }}
    >
      <Media
        imgClassName="object-cover"
        className="h-2/3 w-2/3"
        resource={branding.logo}
      />
    </div>
  )
}
