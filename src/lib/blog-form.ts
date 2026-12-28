import type { BlogDTO } from "@/types/blog";
import type { BlogFormValues } from "@/lib/validations/blog";

/** Values used when creating a brand-new post. */
export function emptyBlogFormValues(author: string): BlogFormValues {
  return {
    title: "",
    slug: "",
    description: "",
    content: "",
    featuredImage: "",
    category: "Technology",
    tags: [],
    author,
    status: "draft",
    featured: false,
  };
}

/** Convert a stored post into the editor's form values. */
export function toBlogFormValues(post: BlogDTO): BlogFormValues {
  return {
    title: post.title,
    slug: post.slug,
    description: post.description,
    content: post.content,
    featuredImage: post.featuredImage ?? "",
    category: post.category,
    tags: post.tags,
    author: post.author,
    status: post.status,
    featured: post.featured,
  };
}
