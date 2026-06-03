import { cn } from '@/lib/utils'

type Props = {
  id: string
  title?: string
  description?: string
  className?: string
  children: React.ReactNode
}

export function HomeSection({ id, title, description, className, children }: Props) {
  return (
    <section id={id} className={cn('scroll-mt-20', className)}>
      {(title || description) && (
        <header className="mb-6 max-w-2xl md:mb-8">
          {title ? (
            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              {title}
            </h2>
          ) : null}
          {description ? (
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </header>
      )}
      {children}
    </section>
  )
}
