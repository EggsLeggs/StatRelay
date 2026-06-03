import { PatternedBackground } from '@/components/patterned-background'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

type Props = {
  children: React.ReactNode
}

export async function LegalPageShell({ children }: Props) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/40 text-foreground">
      <SiteHeader />

      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <PatternedBackground className="opacity-50" />
        <div className="relative z-10 site-container flex min-h-0 flex-1 flex-col py-12 md:py-16">
          {children}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
