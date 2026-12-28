import mongoose, { Schema, type Model } from "mongoose";

import {
  BLOG_CATEGORIES,
  BLOG_STATUSES,
  LIMITS,
  type BlogCategory,
  type BlogStatus,
} from "@/lib/constants";

/** Raw fields stored in the `blogs` collection. */
export interface BlogFields {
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
  /** Set the first time a post is published; kept when it is unpublished. */
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<BlogFields>(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: LIMITS.titleMin,
      maxlength: LIMITS.titleMax,
    },
    slug: {
      type: String,
      required: [true, "Slug is required."],
      trim: true,
      lowercase: true,
      unique: true,
      minlength: LIMITS.slugMin,
      maxlength: LIMITS.slugMax,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug contains invalid characters."],
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      minlength: LIMITS.descriptionMin,
      maxlength: LIMITS.descriptionMax,
    },
    content: {
      type: String,
      required: [true, "Content is required."],
      minlength: LIMITS.contentMin,
      maxlength: LIMITS.contentMax,
    },
    featuredImage: {
      type: String,
      default: null,
      trim: true,
      maxlength: LIMITS.imageUrlMax,
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      enum: {
        values: [...BLOG_CATEGORIES],
        message: "`{VALUE}` is not a supported category.",
      },
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    author: {
      type: String,
      required: [true, "Author is required."],
      trim: true,
      minlength: LIMITS.authorMin,
      maxlength: LIMITS.authorMax,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: [...BLOG_STATUSES],
        message: "`{VALUE}` is not a valid status.",
      },
      default: "draft",
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "blogs",
  },
);

// Supports the public listing queries: status + newest first, and featured.
BlogSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });
BlogSchema.index({ status: 1, featured: 1, publishedAt: -1 });
BlogSchema.index({ status: 1, category: 1, publishedAt: -1 });

/**
 * Reuse the compiled model across hot reloads in development so Mongoose
 * does not throw "OverwriteModelError".
 */
export const Blog: Model<BlogFields> =
  (mongoose.models.Blog as Model<BlogFields> | undefined) ??
  mongoose.model<BlogFields>("Blog", BlogSchema);
