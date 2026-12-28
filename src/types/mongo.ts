import type { Types } from "mongoose";

/**
 * Lean (plain object) representation of a blog document as returned by
 * `.lean()`. Dates may arrive as Date objects (fresh from MongoDB) or as ISO
 * strings (after being restored from the Next.js cache).
 */
export interface BlogLean {
  _id: Types.ObjectId | string;
  title: string;
  slug: string;
  description: string;
  content: string;
  featuredImage?: string | null;
  category: string;
  tags?: string[];
  author: string;
  status: string;
  featured?: boolean;
  publishedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}
