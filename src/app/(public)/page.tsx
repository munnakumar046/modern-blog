import { Suspense } from "react";

import { Hero } from "@/components/blog/hero";
import { HomeContent } from "@/components/blog/home-content";
import { HomeContentSkeleton } from "@/components/blog/skeletons";

/**
 * Homepage: a static, prerendered hero shell with the post feed streamed in
 * behind Suspense (the feed depends on `?q=&category=&page=`).
 */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Hero />
      <Suspense fallback={<HomeContentSkeleton />}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
