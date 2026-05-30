import { DocsRichText } from '@/components/docs-rich-text'
import type { DocContent, DocHeading } from '@/lib/docs-headings'

type Props = {
  title: string
  content: NonNullable<DocContent>
  headings: DocHeading[]
}

export function LegalContentView({ title, content, headings }: Props) {
  return (
    <article>
      <header className="mb-12 text-center md:mb-16">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      </header>
      <DocsRichText content={content} headings={headings} className="legal-prose" />
    </article>
  )
}
