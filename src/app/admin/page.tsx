import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, PlusCircle } from "lucide-react";

import { DashboardSkeleton } from "@/components/admin/page-skeleton";
import { PostsTable } from "@/components/admin/posts-table";
import { StatsCards } from "@/components/admin/stats-cards";
import { Button } from "@/components/ui/button";
import { getAdminStats, getRecentAdminBlogs } from "@/lib/admin-blogs";

export const metadata: Metadata = {
  title: "Dashboard",
};

/** Admin dashboard: stats, recent posts and quick management actions. */
export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const [stats, recentPosts] = await Promise.all([
    getAdminStats(),
    getRecentAdminBlogs(5),
  ]);

  return (
    <div className="space-y-8">
      <StatsCards stats={stats} />

      <section aria-labelledby="recent-posts-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="recent-posts-heading"
              className="font-serif text-2xl font-semibold tracking-tight"
            >
              Recent posts
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
              Your most recently updated articles. Toggle publishing directly
              in the table, or open a post to keep editing.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-9 rounded-full px-4"
            >
              <Link href="/admin/posts">
                Manage all posts
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" className="h-9 rounded-full px-4">
              <Link href="/admin/posts/new">
                <PlusCircle className="size-4" aria-hidden="true" />
                New post
              </Link>
            </Button>
          </div>
        </div>

        <PostsTable
          posts={recentPosts}
          total={stats.total}
          emptyTitle="No posts yet"
          emptyDescription="Start writing your first article — it will show up here as soon as you save it."
        />
      </section>
    </div>
  );
}
