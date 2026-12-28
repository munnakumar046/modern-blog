import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";

import { getPublishedSitemapEntries } from "@/lib/blogs";
import { CACHE_TAGS, SITE_URL } from "@/lib/constants";

/**
 * Sitemap: the homepage plus every published post. It is generated from
 * cached data tagged `blogs`, so publishing or unpublishing a post in the
 * admin invalidates both the pages and this sitemap (`updateTag("blogs")`).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  const posts = await getPublishedSitemapEntries();
  const now = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
