import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogEditorForm } from "@/components/admin/blog-editor-form";
import { EditorSkeleton } from "@/components/admin/page-skeleton";
import { getSession } from "@/lib/auth/session";
import { emptyBlogFormValues } from "@/lib/blog-form";

export const metadata: Metadata = {
  title: "New post",
};

/** Create a new blog post. */
export default function NewPostPage() {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <NewPostContent />
    </Suspense>
  );
}

async function NewPostContent() {
  // The admin layout has already verified the session; we only need the name
  // to pre-fill the author field.
  const session = await getSession();

  return (
    <BlogEditorForm
      mode="create"
      defaultValues={emptyBlogFormValues(session?.name ?? "Admin")}
    />
  );
}
