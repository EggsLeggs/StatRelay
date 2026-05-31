import {
  BlocksFeature,
  CodeBlock,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

export const docsEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3'] }),
    BlocksFeature({
      blocks: [
        CodeBlock({
          defaultLanguage: 'plaintext',
          languages: {
            plaintext: 'Plain Text',
            bash: 'Bash',
            json: 'JSON',
            javascript: 'JavaScript',
            typescript: 'TypeScript',
          },
        }),
      ],
    }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})
