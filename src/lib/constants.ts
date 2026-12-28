/**
 * Shared application constants.
 * Safe to import from both server and client components.
 */

export const SITE_NAME = "Modern Blog";
export const SITE_TAGLINE = "Ideas, stories & craft for modern builders";
export const SITE_DESCRIPTION =
  "Modern Blog is a publication about software engineering, design, productivity and career growth — practical writing for people who build things on the web.";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

/** Categories available to blog posts (stored as strings in MongoDB). */
export const BLOG_CATEGORIES = [
  "Technology",
  "Engineering",
  "Design",
  "Productivity",
  "Career",
  "Business",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/** Publication states for a blog post. */
export const BLOG_STATUSES = ["draft", "published"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

/** Number of posts per page on public pages and in the admin table. */
export const PUBLIC_PAGE_SIZE = 6;
export const ADMIN_PAGE_SIZE = 8;

/** How many related posts are shown on a blog details page. */
export const RELATED_POSTS_LIMIT = 3;
/** How many featured posts the homepage requests. */
export const FEATURED_POSTS_LIMIT = 3;

/** Tag constraints (shared by the editor UI and server validation). */
export const MAX_TAGS = 6;
export const MAX_TAG_LENGTH = 24;

/** Field limits, mirrored in the Mongoose schema and the Zod schema. */
export const LIMITS = {
  titleMin: 5,
  titleMax: 120,
  slugMin: 3,
  slugMax: 80,
  descriptionMin: 20,
  descriptionMax: 300,
  contentMin: 100,
  contentMax: 100_000,
  authorMin: 2,
  authorMax: 60,
  imageUrlMax: 2048,
} as const;

/** Cache tags used by `"use cache"` functions (invalidated with `updateTag`). */
export const CACHE_TAGS = {
  blogs: "blogs",
} as const;

/**
 * Accent styles per category, used for gradients and placeholders when a post
 * has no featured image. Static Tailwind classes so they survive purging.
 */
export const CATEGORY_STYLES: Record<
  BlogCategory,
  { gradient: string; soft: string }
> = {
  Technology: {
    gradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
    soft: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  Engineering: {
    gradient: "from-sky-500 via-cyan-500 to-teal-500",
    soft: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  Design: {
    gradient: "from-rose-500 via-pink-500 to-orange-400",
    soft: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  Productivity: {
    gradient: "from-amber-500 via-orange-500 to-red-400",
    soft: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  Career: {
    gradient: "from-emerald-500 via-green-500 to-lime-500",
    soft: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  Business: {
    gradient: "from-slate-600 via-slate-500 to-zinc-400",
    soft: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  },
};
