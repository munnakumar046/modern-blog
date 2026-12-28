import { z } from "zod";

import {
  BLOG_CATEGORIES,
  BLOG_STATUSES,
  LIMITS,
  MAX_TAGS,
  MAX_TAG_LENGTH,
} from "@/lib/constants";
import { isHttpsUrl } from "@/lib/format";

export const slugSchema = z
  .string()
  .trim()
  .min(LIMITS.slugMin, `Slug must be at least ${LIMITS.slugMin} characters.`)
  .max(LIMITS.slugMax, `Slug must be ${LIMITS.slugMax} characters or fewer.`)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single hyphens only.",
  );

/**
 * Single source of truth for blog validation.
 * Used by React Hook Form on the client and re-validated in Server Actions.
 */
export const blogFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(LIMITS.titleMin, `Title must be at least ${LIMITS.titleMin} characters.`)
    .max(LIMITS.titleMax, `Title must be ${LIMITS.titleMax} characters or fewer.`),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .min(
      LIMITS.descriptionMin,
      `Description must be at least ${LIMITS.descriptionMin} characters.`,
    )
    .max(
      LIMITS.descriptionMax,
      `Description must be ${LIMITS.descriptionMax} characters or fewer.`,
    ),
  content: z
    .string()
    .trim()
    .min(LIMITS.contentMin, `Content must be at least ${LIMITS.contentMin} characters.`)
    .max(LIMITS.contentMax, "Content is too long."),
  featuredImage: z
    .string()
    .trim()
    .max(LIMITS.imageUrlMax, "Image URL is too long.")
    .refine(
      (value) => value === "" || isHttpsUrl(value),
      "Enter a valid image URL that starts with https://.",
    ),
  category: z.enum(BLOG_CATEGORIES, { error: "Choose a valid category." }),
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Tags cannot be empty.")
        .max(MAX_TAG_LENGTH, `Each tag must be ${MAX_TAG_LENGTH} characters or fewer.`),
    )
    .max(MAX_TAGS, `You can add up to ${MAX_TAGS} tags.`),
  author: z
    .string()
    .trim()
    .min(LIMITS.authorMin, "Author name is required.")
    .max(LIMITS.authorMax, `Author name must be ${LIMITS.authorMax} characters or fewer.`),
  status: z.enum(BLOG_STATUSES, { error: "Choose a valid status." }),
  featured: z.boolean(),
});

export type BlogFormValues = z.infer<typeof blogFormSchema>;
export type BlogFormInput = z.input<typeof blogFormSchema>;

/** Schema for the "publish / unpublish" toggle action. */
export const setBlogStatusSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid post id."),
  status: z.enum(BLOG_STATUSES, { error: "Choose a valid status." }),
});

/** Lowercase, trim, de-duplicate and cap tags. */
export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of tags) {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    normalized.push(tag);
    if (normalized.length >= MAX_TAGS) break;
  }

  return normalized;
}

/** Convert validated form values into the shape stored in MongoDB. */
export function toBlogPersistenceValues(values: BlogFormValues) {
  return {
    title: values.title,
    slug: values.slug,
    description: values.description,
    content: values.content,
    featuredImage: values.featuredImage ? values.featuredImage : null,
    category: values.category,
    tags: normalizeTags(values.tags),
    author: values.author,
    status: values.status,
    featured: values.featured,
  };
}
