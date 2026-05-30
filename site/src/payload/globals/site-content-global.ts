import type { Access, GlobalConfig } from 'payload'

import { docsEditor } from '@/payload/editors/docs-editor'

type SiteContentGlobalOptions = {
  slug: string
  label: string
  description: string
  contentLabel?: string
  read: Access
  update: Access
}

export function siteContentGlobal(options: SiteContentGlobalOptions): GlobalConfig {
  return {
    slug: options.slug,
    label: options.label,
    admin: {
      group: 'Site',
      description: options.description,
    },
    access: {
      read: options.read,
      update: options.update,
    },
    fields: [
      {
        name: 'content',
        type: 'richText',
        label: options.contentLabel ?? 'Content',
        required: false,
        editor: docsEditor,
        admin: {
          description:
            'Use H1, H2, and H3 headings in the editor. Page navigation is built automatically from headings.',
        },
      },
    ],
  }
}
