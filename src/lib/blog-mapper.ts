import { estimateReadingTime } from "@/lib/format";
import type { BlogCategory, BlogStatus } from "@/lib/constants";
import type { BlogDTO, BlogListItem } from "@/types/blog";
import type { BlogLean } from "@/types/mongo";

function toIso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Full blog DTO (used on the details page and in the edit form). */
export function toBlogDTO(doc: BlogLean): BlogDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    description: doc.description,
    content: doc.content,
    featuredImage: doc.featuredImage ?? null,
    category: doc.category as BlogCategory,
    tags: doc.tags ?? [],
    author: doc.author,
    status: doc.status as BlogStatus,
    featured: Boolean(doc.featured),
    publishedAt: toIso(doc.publishedAt),
    createdAt: toIso(doc.createdAt) ?? new Date(0).toISOString(),
    updatedAt: toIso(doc.updatedAt) ?? new Date(0).toISOString(),
    readingTime: estimateReadingTime(doc.content),
  };
}

/** Lighter DTO with everything a card or table row needs except `content`. */
export function toBlogListItem(doc: BlogLean): BlogListItem {
  const { content: _content, ...rest } = toBlogDTO(doc);
  void _content;
  return rest;
}
