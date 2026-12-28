import { FeaturedPosts } from "@/components/blog/featured-posts";
import { LatestPosts } from "@/components/blog/latest-posts";
import { parsePublicBlogQuery } from "@/lib/blog-query";
import { getFeaturedBlogs, getPublishedBlogs } from "@/lib/blogs";

interface HomeContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Streaming part of the homepage. Reads `?q=&category=&page=` at request time
 * and loads cached posts. Rendered inside `<Suspense>` from `page.tsx`.
 */
export async function HomeContent({ searchParams }: HomeContentProps) {
  const params = await searchParams;
  const { q, category, page } = parsePublicBlogQuery(params);
  const isBrowsingAll = !q && !category && page === 1;

  const [featuredPosts, initialResult] = await Promise.all([
    isBrowsingAll ? getFeaturedBlogs() : Promise.resolve([]),
    getPublishedBlogs({ q, category, page }),
  ]);

  // If the requested page is beyond the last page (e.g. posts were unpublished
  // or deleted), show the last valid page instead of an empty grid.
  let result = initialResult;
  if (result.items.length === 0 && result.total > 0 && page > result.totalPages) {
    result = await getPublishedBlogs({ q, category, page: result.totalPages });
  }

  return (
    <>
      <FeaturedPosts posts={featuredPosts} />
      <LatestPosts result={result} query={{ q, category }} />
    </>
  );
}
