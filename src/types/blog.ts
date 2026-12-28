import type { BlogCategory, BlogStatus } from "@/lib/constants";

/**
 * Plain, serializable blog post used across the app.
 * Dates are ISO strings so objects can cross the Server -> Client boundary
 * (and the cache boundary for `"use cache"` functions) without surprises.
 */
export interface BlogDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  featuredImage: string | null;
  category: BlogCategory;
  tags: string[];
  author: string;
  status: BlogStatus;
  featured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Estimated reading time in minutes. */
  readingTime: number;
}

/** Blog post without the heavy `content` field (cards, tables, lists). */
export type BlogListItem = Omit<BlogDTO, "content">;

export interface BlogListResult {
  items: BlogListItem[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

export interface PublicBlogQuery {
  q?: string;
  category?: string;
  page?: number;
}

export interface AdminBlogQuery extends PublicBlogQuery {
  status?: string;
}

export interface AdminBlogStats {
  total: number;
  published: number;
  drafts: number;
  featured: number;
}
