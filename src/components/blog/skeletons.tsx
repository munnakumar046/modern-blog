import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Placeholder for the hero search box + category pills. */
export function HeroFiltersSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <Skeleton className="h-13 flex-1 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton key={index} className="h-8 w-24 rounded-full" />
        ))}
      </div>
    </div>
  );
}

function FeaturedCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none lg:aspect-[16/9]" />
      <div className="space-y-3 p-6 sm:p-8">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-8 w-11/12" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex items-center gap-3 pt-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedCompactSkeleton() {
  return (
    <div className="grid flex-1 grid-cols-[7.5rem_1fr] overflow-hidden rounded-2xl border border-border/70 bg-card sm:grid-cols-[12rem_1fr]">
      <Skeleton className="min-h-[9.5rem] rounded-none" />
      <div className="space-y-2.5 p-4 sm:p-5">
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3.5 w-32" />
      </div>
    </div>
  );
}

/** Placeholder for the "Featured stories" section. */
export function FeaturedPostsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="space-y-2.5">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <FeaturedCardSkeleton />
        <div className="flex flex-col gap-6">
          <FeaturedCompactSkeleton />
          <FeaturedCompactSkeleton />
        </div>
      </div>
    </section>
  );
}

/** Placeholder cards for a blog grid. */
export function BlogGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-hidden="true"
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border/70 bg-card"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5 sm:p-6">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex items-center gap-2.5 border-t border-border/60 pt-4">
              <Skeleton className="size-8 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Placeholder for the "Latest articles" section on the homepage. */
export function LatestPostsSkeleton({
  showFeatured = true,
}: {
  showFeatured?: boolean;
}) {
  return (
    <div aria-hidden="true">
      {showFeatured && <FeaturedPostsSkeleton />}
      <section className="border-t border-border/60 bg-muted/25">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="mt-8">
            <BlogGridSkeleton count={6} />
          </div>
        </div>
      </section>
    </div>
  );
}

/** Full homepage content placeholder used while posts stream in. */
export function HomeContentSkeleton() {
  return (
    <div aria-hidden="true" role="status" aria-label="Loading articles">
      <LatestPostsSkeleton />
      <span className="sr-only">Loading articles…</span>
    </div>
  );
}

/** Placeholder for an article details page. */
export function ArticleSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading article"
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-4/5" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton className="size-11 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </div>
      <Skeleton className="mt-10 aspect-[16/9] w-full rounded-3xl" />
      <div className="mx-auto mt-10 max-w-3xl space-y-4">
        {Array.from({ length: 10 }).map((_, index) => (
          <Skeleton
            key={index}
            className={cn("h-4", index % 4 === 3 ? "w-3/5" : "w-full")}
          />
        ))}
      </div>
      <span className="sr-only">Loading article…</span>
    </div>
  );
}
