import { CheckCircle2, FilePenLine, Files, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AdminBlogStats } from "@/types/blog";

interface StatsCardsProps {
  stats: AdminBlogStats;
}

/** Dashboard KPI cards: total, published, drafts and featured posts. */
export function StatsCards({ stats }: StatsCardsProps) {
  const publishedShare =
    stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;

  const cards = [
    {
      label: "Total posts",
      value: stats.total,
      hint: "All articles in the database",
      icon: Files,
      iconClass: "bg-primary/10 text-primary",
      accentClass: "from-primary/60 to-primary/0",
    },
    {
      label: "Published",
      value: stats.published,
      hint: `${publishedShare}% of all posts are live`,
      icon: CheckCircle2,
      iconClass:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      accentClass: "from-emerald-500/60 to-emerald-500/0",
    },
    {
      label: "Drafts",
      value: stats.drafts,
      hint: "Waiting to be finished or published",
      icon: FilePenLine,
      iconClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      accentClass: "from-amber-500/60 to-amber-500/0",
    },
    {
      label: "Featured",
      value: stats.featured,
      hint: "Pinned to the homepage picks",
      icon: Star,
      iconClass: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400",
      accentClass: "from-fuchsia-500/60 to-fuchsia-500/0",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="relative overflow-hidden rounded-2xl border border-border/70 ring-0"
        >
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r",
              card.accentClass,
            )}
            aria-hidden="true"
          />
          <CardContent className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">
                {card.label}
              </p>
              <p className="mt-1.5 font-serif text-4xl font-semibold tracking-tight tabular-nums">
                {card.value}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {card.hint}
              </p>
            </div>
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                card.iconClass,
              )}
              aria-hidden="true"
            >
              <card.icon className="size-5" />
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/** Skeleton version for Suspense fallbacks. */
export function StatsCardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-[8.75rem] animate-pulse rounded-2xl border border-border/70 bg-card"
        />
      ))}
    </div>
  );
}
