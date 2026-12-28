import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";

import { BlogCover } from "@/components/blog/blog-cover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_STYLES } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogListItem } from "@/types/blog";

interface BlogCardProps {
  post: BlogListItem;
  /** Set on the first cards of a page to improve LCP. */
  priority?: boolean;
}

/** Standard blog card used in the latest grid and the related posts section. */
export function BlogCard({ post, priority = false }: BlogCardProps) {
  const href = `/blog/${post.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="block outline-none"
      >
        <BlogCover
          src={post.featuredImage}
          alt={post.title}
          category={post.category}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="aspect-[16/10] w-full"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
          <Badge
            variant="secondary"
            className={cn(
              "rounded-full px-2.5 py-0.5 font-medium",
              CATEGORY_STYLES[post.category].soft,
            )}
          >
            {post.category}
          </Badge>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {post.readingTime} min read
          </span>
        </div>

        <h3 className="mt-3.5 font-serif text-xl font-semibold leading-snug tracking-tight text-balance">
          <Link
            href={href}
            className="rounded-sm outline-none transition-colors group-hover:text-primary focus-visible:text-primary focus-visible:underline focus-visible:underline-offset-4"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">
          {post.description}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(post.author)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{post.author}</p>
              <p className="text-xs text-muted-foreground">
                {formatDate(post.publishedAt ?? post.createdAt)}
              </p>
            </div>
          </div>
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}
