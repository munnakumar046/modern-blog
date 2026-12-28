import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder rows for the admin posts table. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border/70 bg-card"
    >
      <div className="h-11 border-b border-border/60 bg-muted/40" />
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-border/60 px-5 py-4 last:border-b-0"
        >
          <Skeleton className="h-12 w-16 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
          <Skeleton className="hidden h-5 w-24 rounded-full md:block" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Fallback for the admin dashboard (stats + recent posts table). */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="space-y-8"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[8.75rem] animate-pulse rounded-2xl border border-border/70 bg-card"
          />
        ))}
      </div>
      <div className="space-y-4">
        <div className="space-y-2" aria-hidden="true">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <TableSkeleton rows={5} />
      </div>
      <span className="sr-only">Loading dashboard…</span>
    </div>
  );
}

/** Fallback for the "All posts" page (filters + table). */
export function PostsPageSkeleton() {
  return (
    <div role="status" aria-label="Loading posts" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2" aria-hidden="true">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>
      <Skeleton className="h-[4.75rem] w-full rounded-2xl" />
      <TableSkeleton rows={6} />
      <span className="sr-only">Loading posts…</span>
    </div>
  );
}

/** Fallback for the create/edit post forms. */
export function EditorSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading editor"
      className="space-y-6"
      aria-hidden="true"
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-28 rounded-full" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-5 rounded-2xl border border-border/70 bg-card p-6">
          <Skeleton className="h-5 w-24" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-[30rem] w-full rounded-xl" />
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
      <span className="sr-only">Loading editor…</span>
    </div>
  );
}
