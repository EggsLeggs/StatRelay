type Props = {
  title: string
  adminPath: string
}

export function SiteContentEmptyState({ title, adminPath }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Content has not been published yet. Add content in the Payload admin under {adminPath}.
      </p>
    </div>
  )
}
