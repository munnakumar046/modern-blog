import { Newspaper } from "lucide-react";

import { BlogCard } from "@/components/blog/blog-card";
import { EmptyState } from "@/components/blog/empty-state";
import { Pagination } from "@/components/blog/pagination";
import type { BlogListResult } from "@/types/blog";

interface LatestPostsProps {
  result: BlogListResult;
  query: { q: string; category: string };
}

/**
 * "Latest articles" section: filter-aware heading, responsive card grid,
 * empty state and pagination. Pagination links keep the active search and
 * category and jump back to this section.
 */
export function LatestPosts({ result, query }: LatestPostsProps) {
  const { items, total, page, totalPages } = result;
  const { q, category } = query;

  function buildPageHref(targetPage: number): string {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (targetPage > 1) params.set("page", String(targetPage));
    const search = params.toString();
    return `${search ? `/?${search}` : "/"}#latest`;
  }

  const summary = buildSummary(total, q, category);

  return (
    <section
      id="latest"
      aria-labelledby="latest-heading"
      className="scroll-mt-20 border-t border-border/60 bg-muted/25"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              <Newspaper className="size-3.5" aria-hidden="true" />
              The journal
            </p>
            <h2
              id="latest-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              {q || category ? "Search results" : "Latest articles"}
            </h2>
            <p className="mt-2 text-muted-foreground" aria-live="polite">
              {summary}
            </p>
          </div>
          {totalPages > 1 && (
            <p className="text-sm text-muted-foreground">
              Page <span className="font-medium text-foreground">{page}</span> of{" "}
              {totalPages}
            </p>
          )}
        </div>

        {items.length > 0 ? (
          <>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((post, index) => (
                <BlogCard key={post.id} post={post} priority={index < 3} />
              ))}
            </div>

            <Pagination
              className="mt-12"
              page={page}
              totalPages={totalPages}
              buildHref={buildPageHref}
              ariaLabel="Blog pagination"
            />
          </>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No stories found"
              description={
                q
                  ? `We couldn't find any published articles matching “${q}”${category ? ` in ${category}` : ""}. Try a different keyword or browse all stories.`
                  : `There are no published articles in ${category} yet. Check back soon or explore another topic.`
              }
              actionLabel="Clear filters"
              actionHref="/#latest"
            />
          </div>
        )}
      </div>
    </section>
  );
}

function buildSummary(total: number, q: string, category: string): string {
  const noun = total === 1 ? "article" : "articles";

  if (q && category) {
    return `${total} ${noun} in ${category} matching “${q}”.`;
  }
  if (q) return `${total} ${noun} matching “${q}”.`;
  if (category) return `${total} ${noun} filed under ${category}.`;
  return `Fresh perspectives and practical guides — ${total} ${noun} and counting.`;
}
