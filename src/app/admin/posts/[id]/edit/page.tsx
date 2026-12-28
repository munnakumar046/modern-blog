import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, FileQuestion } from "lucide-react";

import { BlogEditorForm } from "@/components/admin/blog-editor-form";
import { EditorSkeleton } from "@/components/admin/page-skeleton";
import { Button } from "@/components/ui/button";
import { getAdminBlogById } from "@/lib/admin-blogs";
import { toBlogFormValues } from "@/lib/blog-form";

export const metadata: Metadata = {
  title: "Edit post",
};

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

/** Edit an existing blog post. */
export default function EditPostPage({ params }: EditPostPageProps) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditPostContent params={params} />
    </Suspense>
  );
}

async function EditPostContent({ params }: EditPostPageProps) {
  const { id } = await params;
  const post = await getAdminBlogById(id);

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-20 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <FileQuestion className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-semibold tracking-tight">
          Post not found
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          This post may have been deleted, or the link is incorrect. Head back
          to the posts list to pick another article.
        </p>
        <Button asChild size="lg" className="mt-6 h-10 rounded-full px-5">
          <Link href="/admin/posts">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to posts
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <BlogEditorForm
      mode="edit"
      postId={post.id}
      liveSlug={post.status === "published" ? post.slug : null}
      defaultValues={toBlogFormValues(post)}
    />
  );
}
