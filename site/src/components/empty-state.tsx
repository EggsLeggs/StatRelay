import type { Icon } from '@phosphor-icons/react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: Icon
  title: string
  description: string
  action?: {
    label: string
  } & ({ onClick: () => void } | { href: string })
}

export function EmptyState({ icon: IconComponent, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 max-w-sm mx-auto text-center">
      <IconComponent size={48} className="text-muted-foreground mb-4" weight="regular" />
      <h3 className="text-lg font-semibold text-muted-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground/70 mb-6">{description}</p>
      {action && (
        'href' in action ? (
          <Button asChild>
            <Link href={action.href}>{action.label}</Link>
          </Button>
        ) : (
          <Button onClick={action.onClick}>{action.label}</Button>
        )
      )}
    </div>
  )
}

