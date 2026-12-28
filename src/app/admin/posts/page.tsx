import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { TableSkeleton } from "@/components/admin/page-skeleton";
import { PostsFilters } from "@/components/admin/posts-filters";
import { PostsTable } from "@/components/admin/posts-table";
import { Pagination } from "@/components/blog/pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminBlogs } from "@/lib/admin-blogs";
import { parseAdminBlogQuery } from "@/lib/blog-query";

export const metadata: Metadata = {
  title: "All posts",
};

/** All posts (drafts + published) with search, filters and pagination. */
export default function AdminPostsPage({
  searchParams,
}: PageProps<"/admin/posts">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            Posts
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
            Search, filter, publish, unpublish, edit or delete any article on
            the blog.
          </p>
        </div>
        <Button asChild size="lg" className="h-9 shrink-0 rounded-full px-4">
          <Link href="/admin/posts/new">Write a new post</Link>
        </Button>
      </div>

      <Card className="rounded-2xl border border-border/70 px-4 py-4 ring-0">
        <Suspense fallback={<FiltersSkeleton />}>
          <PostsFilters />
        </Suspense>
      </Card>

      <Suspense fallback={<TableSkeleton rows={6} />}>
        <PostsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PostsContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/posts">["searchParams"];
}) {
  const params = await searchParams;
  const { q, category, status, page } = parseAdminBlogQuery(params);
  const isFiltered = Boolean(q || category || status);

  let result = await getAdminBlogs({ q, category, status, page });

  // Clamp out-of-range pages (e.g. after deleting the last post on a page).
  if (result.items.length === 0 && result.total > 0 && page > result.totalPages) {
    result = await getAdminBlogs({
      q,
      category,
      status,
      page: result.totalPages,
    });
  }

  function buildPageHref(targetPage: number): string {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (status) next.set("status", status);
    if (category) next.set("category", category);
    if (targetPage > 1) next.set("page", String(targetPage));
    const search = next.toString();
    return search ? `/admin/posts?${search}` : "/admin/posts";
  }

  return (
    <>
      <PostsTable
        posts={result.items}
        page={result.page}
        total={result.total}
        emptyTitle={isFiltered ? "No posts match your filters" : "No posts yet"}
        emptyDescription={
          isFiltered
            ? "Try a different search term, or clear the filters to see every post."
            : "Create your first article — drafts and published posts will both appear here."
        }
        emptyAction={
          isFiltered
            ? { href: "/admin/posts", label: "Clear filters" }
            : { href: "/admin/posts/new", label: "Write a new post" }
        }
      />

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        buildHref={buildPageHref}
        ariaLabel="Posts pagination"
        className="pt-2"
      />
    </>
  );
}

function FiltersSkeleton() {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center" aria-hidden="true">
      <Skeleton className="h-10 flex-1 rounded-xl" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-36 rounded-xl" />
        <Skeleton className="h-10 w-44 rounded-xl" />
      </div>
    </div>
  );
}


