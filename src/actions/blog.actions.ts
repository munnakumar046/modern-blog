"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Types } from "mongoose";

import { getSession } from "@/lib/auth/session";
import { CACHE_TAGS, type BlogStatus } from "@/lib/constants";
import { connectToDatabase } from "@/lib/mongodb";
import {
  blogFormSchema,
  setBlogStatusSchema,
  toBlogPersistenceValues,
  type BlogFormValues,
} from "@/lib/validations/blog";
import { zodFieldErrors } from "@/lib/validations/errors";
import { Blog } from "@/models/Blog";
import type { ActionResult } from "@/types/action";
import type { BlogLean } from "@/types/mongo";

/**
 * Blog CRUD Server Actions.
 *
 * Security: every action re-checks the admin session on the server before
 * touching the database. Proxy redirects are a UX convenience only and are
 * never treated as authorization.
 */

const UNAUTHORIZED_MESSAGE =
  "You must be signed in as an admin to perform this action.";

const SLUG_TAKEN_MESSAGE = "A post with this slug already exists.";

type BlogMutationData = {
  id: string;
  slug: string;
  status: BlogStatus;
};

/** Returns true when the current request has a valid admin session. */
async function isAuthorizedAdmin(): Promise<boolean> {
  const session = await getSession();
  return session?.role === "admin";
}

/**
 * Expire every cached public blog query immediately. `updateTag` is the
 * Next.js 16 read-your-own-writes primitive for Server Actions; it also clears
 * the client router cache so the next visit to public pages shows fresh data.
 * `revalidatePath` additionally refreshes the affected page segments.
 */
function invalidatePublicBlogCache(): void {
  updateTag(CACHE_TAGS.blogs);
  revalidatePath("/");
  // The detail page lives in the `(public)` route group. `revalidatePath` with
  // a dynamic segment requires the route file path including the route group,
  // otherwise the prerendered `/blog/[slug]` pages are not invalidated.
  revalidatePath("/(public)/blog/[slug]", "page");
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

function slugTakenFailure(): ActionResult<BlogMutationData> {
  return {
    success: false,
    message: SLUG_TAKEN_MESSAGE,
    fieldErrors: {
      slug: ["This slug is already in use. Please choose a different one."],
    },
  };
}

function invalidIdFailure(): ActionResult<BlogMutationData> {
  return { success: false, message: "Invalid post id." };
}

/** CREATE — add a new post as a draft or directly publish it. */
export async function createBlogAction(
  input: BlogFormValues,
): Promise<ActionResult<BlogMutationData>> {
  if (!(await isAuthorizedAdmin())) {
    return { success: false, message: UNAUTHORIZED_MESSAGE };
  }

  const parsed = blogFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();

    const data = toBlogPersistenceValues(parsed.data);

    const existing = await Blog.exists({ slug: data.slug });
    if (existing) {
      return slugTakenFailure();
    }

    const created = await Blog.create({
      ...data,
      publishedAt: data.status === "published" ? new Date() : null,
    });

    invalidatePublicBlogCache();

    return {
      success: true,
      message:
        data.status === "published"
          ? "Post published successfully."
          : "Draft saved successfully.",
      data: {
        id: String(created._id),
        slug: created.slug,
        status: created.status,
      },
    };
  } catch (error) {
    console.error("[blog] createBlogAction failed:", error);
    if (isDuplicateKeyError(error)) return slugTakenFailure();
    return { success: false, message: "Could not save the post. Please try again." };
  }
}

/** UPDATE — edit an existing post; `input.status` controls publish state. */
export async function updateBlogAction(
  id: string,
  input: BlogFormValues,
): Promise<ActionResult<BlogMutationData>> {
  if (!(await isAuthorizedAdmin())) {
    return { success: false, message: UNAUTHORIZED_MESSAGE };
  }

  if (!Types.ObjectId.isValid(id)) {
    return invalidIdFailure();
  }

  const parsed = blogFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();

    const existing = await Blog.findById(id).lean<BlogLean | null>();

    if (!existing) {
      return { success: false, message: "This post no longer exists." };
    }

    const data = toBlogPersistenceValues(parsed.data);

    const slugTaken = await Blog.exists({
      slug: data.slug,
      _id: { $ne: existing._id },
    });

    if (slugTaken) {
      return slugTakenFailure();
    }

    // Keep the original publication date across edits and republications.
    const publishedAt =
      data.status === "published"
        ? (existing.publishedAt ?? new Date())
        : (existing.publishedAt ?? null);

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $set: { ...data, publishedAt } },
      { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
      return { success: false, message: "This post no longer exists." };
    }

    invalidatePublicBlogCache();

    const wasPublished = existing.status === "published";
    const isPublished = data.status === "published";

    let message = "Draft saved successfully.";
    if (isPublished && !wasPublished) message = "Post published successfully.";
    else if (isPublished && wasPublished) message = "Post updated successfully.";
    else if (!isPublished && wasPublished) message = "Post moved to drafts.";

    return {
      success: true,
      message,
      data: { id: String(updated._id), slug: updated.slug, status: updated.status },
    };
  } catch (error) {
    console.error("[blog] updateBlogAction failed:", error);
    if (isDuplicateKeyError(error)) return slugTakenFailure();
    return { success: false, message: "Could not update the post. Please try again." };
  }
}

/** DELETE — permanently remove a post. */
export async function deleteBlogAction(
  id: string,
): Promise<ActionResult<{ title: string }>> {
  if (!(await isAuthorizedAdmin())) {
    return { success: false, message: UNAUTHORIZED_MESSAGE };
  }

  if (!Types.ObjectId.isValid(id)) {
    return { success: false, message: "Invalid post id." };
  }

  try {
    await connectToDatabase();

    const deleted = await Blog.findByIdAndDelete(id);

    if (!deleted) {
      return { success: false, message: "This post no longer exists." };
    }

    invalidatePublicBlogCache();

    return {
      success: true,
      message: `"${deleted.title}" was deleted permanently.`,
      data: { title: deleted.title },
    };
  } catch (error) {
    console.error("[blog] deleteBlogAction failed:", error);
    return { success: false, message: "Could not delete the post. Please try again." };
  }
}

/** PUBLISH / UNPUBLISH — quick status toggle from the posts table. */
export async function setBlogStatusAction(input: {
  id: string;
  status: BlogStatus;
}): Promise<ActionResult<BlogMutationData>> {
  if (!(await isAuthorizedAdmin())) {
    return { success: false, message: UNAUTHORIZED_MESSAGE };
  }

  const parsed = setBlogStatusSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, message: "Invalid status update request." };
  }

  const { id, status } = parsed.data;

  try {
    await connectToDatabase();

    const existing = await Blog.findById(id).lean<BlogLean | null>();

    if (!existing) {
      return { success: false, message: "This post no longer exists." };
    }

    if (existing.status === status) {
      return {
        success: true,
        message: status === "published" ? "Post is already published." : "Post is already a draft.",
        data: { id, slug: existing.slug, status },
      };
    }

    const publishedAt =
      status === "published" ? (existing.publishedAt ?? new Date()) : (existing.publishedAt ?? null);

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $set: { status, publishedAt } },
      { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
      return { success: false, message: "This post no longer exists." };
    }

    invalidatePublicBlogCache();

    return {
      success: true,
      message: status === "published" ? "Post published successfully." : "Post moved to drafts.",
      data: { id: String(updated._id), slug: updated.slug, status: updated.status },
    };
  } catch (error) {
    console.error("[blog] setBlogStatusAction failed:", error);
    return { success: false, message: "Could not update the post status. Please try again." };
  }
}
