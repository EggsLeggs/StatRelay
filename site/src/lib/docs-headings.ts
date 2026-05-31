import type { Doc } from '@/payload/payload-types'

export type DocContent = Doc['content']

export type DocHeading = {
  id: string
  text: string
  tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}

type LexicalNode = {
  type?: string
  tag?: DocHeading['tag']
  text?: string
  children?: LexicalNode[]
}

const NAV_HEADING_TAGS = new Set<DocHeading['tag']>(['h2', 'h3'])

export type DocNavSection = {
  h2: DocHeading | null
  h3s: DocHeading[]
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function getNodeText(node: LexicalNode): string {
  if (node.type === 'text' && typeof node.text === 'string') {
    return node.text
  }

  if (!Array.isArray(node.children)) {
    return ''
  }

  return node.children.map(getNodeText).join('')
}

function assignHeadingId(text: string, usedSlugs: Map<string, number>): string {
  const base = slugifyHeading(text) || 'section'
  const count = usedSlugs.get(base) ?? 0
  usedSlugs.set(base, count + 1)
  return count === 0 ? base : `${base}-${count}`
}

export function extractDocHeadings(content: DocContent | null | undefined): DocHeading[] {
  if (!content?.root?.children) {
    return []
  }

  const headings: DocHeading[] = []
  const usedSlugs = new Map<string, number>()

  function walk(nodes: LexicalNode[]) {
    for (const node of nodes) {
      if (node.type === 'heading' && node.tag) {
        const text = getNodeText(node).trim()
        if (text) {
          headings.push({
            id: assignHeadingId(text, usedSlugs),
            text,
            tag: node.tag,
          })
        }
      }

      if (Array.isArray(node.children)) {
        walk(node.children)
      }
    }
  }

  walk(content.root.children as LexicalNode[])
  return headings
}

export function getDocNavHeadings(headings: DocHeading[]): DocHeading[] {
  return headings.filter((heading) => NAV_HEADING_TAGS.has(heading.tag))
}

export function buildDocNavSections(headings: DocHeading[]): DocNavSection[] {
  const navHeadings = getDocNavHeadings(headings)
  const sections: DocNavSection[] = []
  let current: DocNavSection | null = null

  for (const heading of navHeadings) {
    if (heading.tag === 'h2') {
      if (current) sections.push(current)
      current = { h2: heading, h3s: [] }
      continue
    }

    if (heading.tag === 'h3') {
      if (!current) {
        current = { h2: null, h3s: [] }
      }
      current.h3s.push(heading)
    }
  }

  if (current) sections.push(current)

  return sections
}
