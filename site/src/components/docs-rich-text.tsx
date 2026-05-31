import type { DefaultNodeTypes, SerializedBlockNode } from '@payloadcms/richtext-lexical'
import {
  type JSXConvertersFunction,
  RichText,
} from '@payloadcms/richtext-lexical/react'

import type { DocContent, DocHeading } from '@/lib/docs-headings'
import { cn } from '@/lib/utils'

type CodeBlockFields = {
  code?: string | null
  language?: string | null
}

type DocNodeTypes = DefaultNodeTypes | SerializedBlockNode<CodeBlockFields>

function createDocsJsxConverters(headings: DocHeading[]): JSXConvertersFunction<DocNodeTypes> {
  let headingIndex = 0

  return ({ defaultConverters }) => {
    headingIndex = 0

    return {
      ...defaultConverters,
      heading: ({ node, nodesToJSX }) => {
        const children = nodesToJSX({ nodes: node.children })
        const entry = headings[headingIndex++]
        const Tag = node.tag

        return (
          <Tag id={entry?.id} className="scroll-mt-6">
            {children}
          </Tag>
        )
      },
      blocks: {
        Code: ({ node }: { node: SerializedBlockNode<CodeBlockFields> }) => {
          const code = node.fields.code?.trim()
          if (!code) return null

          const language = node.fields.language?.trim()

          return (
            <pre className="mb-4 overflow-x-auto rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
              <code data-language={language || undefined}>{code}</code>
            </pre>
          )
        },
      },
    }
  }
}

type Props = {
  content: NonNullable<DocContent>
  headings: DocHeading[]
  className?: string
}

export function DocsRichText({ content, headings, className }: Props) {
  return (
    <RichText
      data={content}
      converters={createDocsJsxConverters(headings)}
      className={cn('docs-prose payload-richtext', className)}
    />
  )
}
