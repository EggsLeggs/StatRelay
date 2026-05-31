import { DocsRichText } from '@/components/docs-rich-text'
import { buildDocNavSections, type DocContent, type DocHeading } from '@/lib/docs-headings'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  content: NonNullable<DocContent>
  headings: DocHeading[]
}

const navLinkClass =
  'block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground'

export function SiteContentView({ title, content, headings }: Props) {
  const navSections = buildDocNavSections(headings)

  return (
    <div className="flex min-h-0 flex-1 text-foreground">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center border-b border-border px-6 py-3">
          <h1 className="text-sm font-semibold">{title}</h1>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-6 py-8">
            <DocsRichText content={content} headings={headings} />
          </div>
        </main>
      </div>

      {navSections.length > 0 ? (
        <aside className="flex w-72 min-h-0 shrink-0 flex-col overflow-y-auto border-l border-border px-5 py-6">
          <p className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            On this page
          </p>
          <nav className="flex flex-col gap-3">
            {navSections.map((section) => (
              <div
                key={section.h2?.id ?? section.h3s[0]?.id}
                className="flex flex-col gap-0.5"
              >
                {section.h2 ? (
                  <a href={`#${section.h2.id}`} className={cn(navLinkClass, 'font-medium text-foreground')}>
                    {section.h2.text}
                  </a>
                ) : null}
                {section.h3s.length > 0 ? (
                  <div
                    className={cn(
                      'flex flex-col gap-0.5 border-l border-border',
                      section.h2 ? 'ml-2 pl-2.5' : 'pl-2.5',
                    )}
                  >
                    {section.h3s.map((heading) => (
                      <a key={heading.id} href={`#${heading.id}`} className={navLinkClass}>
                        {heading.text}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
        </aside>
      ) : null}
    </div>
  )
}
