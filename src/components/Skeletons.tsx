export function PublicPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <div className="h-10 w-72 max-w-full animate-pulse rounded-button bg-muted" />
        <div className="h-5 w-96 max-w-full animate-pulse rounded-button bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[380px] animate-pulse rounded-card border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export function BatchDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-5 w-64 animate-pulse rounded-button bg-muted" />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="h-[340px] animate-pulse rounded-card bg-muted sm:h-[420px]" />
          <div className="h-56 animate-pulse rounded-card border border-border bg-card" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <div className="h-72 animate-pulse rounded-card border border-border bg-card" />
          <div className="h-24 animate-pulse rounded-card border border-border bg-card" />
        </div>
      </div>
    </div>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-56 animate-pulse rounded-button bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-button bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-card border border-border bg-card"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-card border border-border bg-card" />
    </div>
  );
}
