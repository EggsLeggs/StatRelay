export default function IntegrationRequestDetailLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="h-12 shrink-0 animate-pulse border-b border-border bg-muted/20" aria-hidden />
      <div className="flex flex-1">
        <div className="flex-1 p-8">
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="h-6 w-32 animate-pulse rounded bg-muted/40" aria-hidden />
            <div className="h-8 w-64 animate-pulse rounded bg-muted/40" aria-hidden />
            <div className="h-32 animate-pulse rounded-lg bg-muted/40" aria-hidden />
          </div>
        </div>
        <div className="w-72 shrink-0 border-l border-border p-5">
          <div className="space-y-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-muted/40" aria-hidden />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
