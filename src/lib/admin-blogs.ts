import "server-only";

import { Types, type QueryFilter } from "mongoose";
import { io } from "next/cache";

import { toBlogDTO, toBlogListItem } from "@/lib/blog-mapper";
import { isValidCategory } from "@/lib/blog-query";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { escapeRegex } from "@/lib/format";
import { connectToDatabase } from "@/lib/mongodb";
import { Blog, type BlogFields } from "@/models/Blog";
import type {
  AdminBlogQuery,
  AdminBlogStats,
  BlogDTO,
  BlogListResult,
} from "@/types/blog";
import type { BlogLean } from "@/types/mongo";

/**
 * Admin (uncached) blog queries.
 *
 * These are intentionally NOT wrapped in `"use cache"`: the dashboard must
 * always show the latest data, including drafts. They are only called from
 * `/admin` pages, which are protected by the proxy and the admin layout guard,
 * and every mutation re-checks the session inside the Server Action.
 *
 * Each query starts with `await io()` so the data is always resolved at
 * request time (never baked into a prerendered shell) under Cache Components.
 */

function clampPage(page: number | undefined): number {
  if (!page || !Number.isFinite(page)) return 1;
  return Math.max(1, Math.floor(page));
}

/** Paginated table of all posts (drafts + published) with filters. */
export async function getAdminBlogs(
  query: AdminBlogQuery = {},
): Promise<BlogListResult> {
  await io();
  await connectToDatabase();

  const q = query.q?.trim() ?? "";
  const status = query.status?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const page = clampPage(query.page);

  const filter: QueryFilter<BlogFields> = {};

  if (status === "draft" || status === "published") {
    filter.status = status;
  }

  if (isValidCategory(category)) {
    filter.category = category;
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { title: pattern },
      { slug: pattern },
      { description: pattern },
      { tags: pattern },
      { author: pattern },
    ];
  }

  const [docs, total] = await Promise.all([
    Blog.find(filter)
      .sort({ updatedAt: -1, createdAt: -1 })
      .skip((page - 1) * ADMIN_PAGE_SIZE)
      .limit(ADMIN_PAGE_SIZE)
      .lean<BlogLean[]>(),
    Blog.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));

  return {
    items: docs.map(toBlogListItem),
    total,
    page,
    totalPages,
    pageSize: ADMIN_PAGE_SIZE,
  };
}

/** Full post (including content) for the edit page. */
export async function getAdminBlogById(id: string): Promise<BlogDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;

  await io();
  await connectToDatabase();

  const doc = await Blog.findById(id).lean<BlogLean | null>();
  return doc ? toBlogDTO(doc) : null;
}

/** Counts for the dashboard stat cards. */
export async function getAdminStats(): Promise<AdminBlogStats> {
  await io();
  await connectToDatabase();

  const [total, published, drafts, featured] = await Promise.all([
    Blog.countDocuments({}),
    Blog.countDocuments({ status: "published" }),
    Blog.countDocuments({ status: "draft" }),
    Blog.countDocuments({ status: "published", featured: true }),
  ]);

  return { total, published, drafts, featured };
}

/** Most recently updated posts for the dashboard "Recent posts" list. */
export async function getRecentAdminBlogs(limit = 5) {
  await io();
  await connectToDatabase();

  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 20);
  const docs = await Blog.find({})
    .sort({ updatedAt: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean<BlogLean[]>();

  return docs.map(toBlogListItem);
}
