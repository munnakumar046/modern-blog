import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { Types, type QueryFilter } from "mongoose";

import { toBlogDTO, toBlogListItem } from "@/lib/blog-mapper";
import { isValidCategory } from "@/lib/blog-query";
import {
  CACHE_TAGS,
  FEATURED_POSTS_LIMIT,
  PUBLIC_PAGE_SIZE,
  RELATED_POSTS_LIMIT,
} from "@/lib/constants";
import { escapeRegex } from "@/lib/format";
import { connectToDatabase } from "@/lib/mongodb";
import { Blog, type BlogFields } from "@/models/Blog";
import type { BlogDTO, BlogListItem, BlogListResult, PublicBlogQuery } from "@/types/blog";
import type { BlogLean } from "@/types/mongo";

/**
 * Public (read-only) blog queries.
 *
 * Every function is cached with `"use cache"`, tagged `blogs`, and expires on
 * its own after a short lifetime. Admin mutations immediately invalidate the
 * tag with `updateTag("blogs")`, so publishing or editing a post is reflected
 * on the public site right away (see `src/actions/blog.actions.ts`).
 */

const NEWEST_FIRST = { publishedAt: -1, createdAt: -1 } as const;

function clampPage(page: number | undefined): number {
  if (!page || !Number.isFinite(page)) return 1;
  return Math.max(1, Math.floor(page));
}

/** Paginated list of published posts with optional search + category filter. */
export async function getPublishedBlogs(
  query: PublicBlogQuery = {},
): Promise<BlogListResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  await connectToDatabase();

  const q = query.q?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const page = clampPage(query.page);

  const filter: QueryFilter<BlogFields> = { status: "published" };

  if (isValidCategory(category)) {
    filter.category = category;
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { tags: pattern },
      { author: pattern },
      { category: pattern },
    ];
  }

  const [docs, total] = await Promise.all([
    Blog.find(filter)
      .sort(NEWEST_FIRST)
      .skip((page - 1) * PUBLIC_PAGE_SIZE)
      .limit(PUBLIC_PAGE_SIZE)
      .lean<BlogLean[]>(),
    Blog.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PUBLIC_PAGE_SIZE));

  return {
    items: docs.map(toBlogListItem),
    total,
    page,
    totalPages,
    pageSize: PUBLIC_PAGE_SIZE,
  };
}

/**
 * Featured published posts, newest first. If fewer than `limit` posts are
 * explicitly marked as featured, the remaining slots are filled with the
 * latest published posts so the homepage section never looks empty.
 */
export async function getFeaturedBlogs(
  limit: number = FEATURED_POSTS_LIMIT,
): Promise<BlogListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  await connectToDatabase();

  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 6);

  const featuredDocs = await Blog.find({ status: "published", featured: true })
    .sort(NEWEST_FIRST)
    .limit(safeLimit)
    .lean<BlogLean[]>();

  const items = featuredDocs.map(toBlogListItem);

  if (items.length < safeLimit) {
    const excludeIds = featuredDocs.map((doc) => doc._id);
    const fillFilter: QueryFilter<BlogFields> = {
      status: "published",
      ...(excludeIds.length > 0 ? { _id: { $nin: excludeIds } } : {}),
    };

    const fillDocs = await Blog.find(fillFilter)
      .sort(NEWEST_FIRST)
      .limit(safeLimit - items.length)
      .lean<BlogLean[]>();

    items.push(...fillDocs.map(toBlogListItem));
  }

  return items;
}

/** Full published post for the public details page, or `null`. */
export async function getPublishedBlogBySlug(
  slug: string,
): Promise<BlogDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  await connectToDatabase();

  const doc = await Blog.findOne({
    slug: normalizedSlug,
    status: "published",
  }).lean<BlogLean | null>();

  return doc ? toBlogDTO(doc) : null;
}

/**
 * Related posts: published posts in the same category first, then filled with
 * the latest published posts so up to `limit` cards are always returned.
 */
export async function getRelatedBlogs(
  currentPostId: string,
  category: string,
  limit: number = RELATED_POSTS_LIMIT,
): Promise<BlogListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  if (!Types.ObjectId.isValid(currentPostId)) return [];

  await connectToDatabase();

  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 6);
  const sameCategory = isValidCategory(category)
    ? await Blog.find({
        status: "published",
        category,
        _id: { $ne: new Types.ObjectId(currentPostId) },
      })
        .sort(NEWEST_FIRST)
        .limit(safeLimit)
        .lean<BlogLean[]>()
    : [];

  const items = sameCategory.map(toBlogListItem);

  if (items.length < safeLimit) {
    const excludeIds = [
      new Types.ObjectId(currentPostId),
      ...sameCategory.map((doc) => doc._id),
    ];

    const fillDocs = await Blog.find({
      status: "published",
      _id: { $nin: excludeIds },
    })
      .sort(NEWEST_FIRST)
      .limit(safeLimit - items.length)
      .lean<BlogLean[]>();

    items.push(...fillDocs.map(toBlogListItem));
  }

  return items;
}

/**
 * Slugs + last-modified timestamps for `generateStaticParams` and
 * `sitemap.xml`. Returns an empty list (instead of failing the build) when the
 * database is unreachable, so pages can still render at request time.
 */
export async function getPublishedSitemapEntries(): Promise<
  { slug: string; updatedAt: string }[]
> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  try {
    await connectToDatabase();
    const docs = await Blog.find({ status: "published" })
      .select({ slug: 1, updatedAt: 1, publishedAt: 1 })
      .sort({ publishedAt: -1 })
      .lean<Pick<BlogLean, "slug" | "updatedAt" | "publishedAt">[]>();

    return docs.map((doc) => ({
      slug: doc.slug,
      updatedAt: new Date(doc.updatedAt).toISOString(),
    }));
  } catch (error) {
    console.error("[blogs] Could not load sitemap entries:", error);
    return [];
  }
}
