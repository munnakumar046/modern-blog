import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Sparkles } from "lucide-react";

import { BlogCover } from "@/components/blog/blog-cover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_STYLES } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogListItem } from "@/types/blog";

/**
 * Featured section: the newest featured post becomes a large editorial card,
 * the remaining featured posts are stacked beside it. Falls back gracefully to
 * one, two or three posts.
 */
export function FeaturedPosts({ posts }: { posts: BlogListItem[] }) {
  if (posts.length === 0) return null;

  const [lead, ...rest] = posts;

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Editor&apos;s picks
          </p>
          <h2
            id="featured-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Featured stories
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Hand-picked articles that are worth a slow, unhurried read.
          </p>
        </div>
        <Link
          href="/#latest"
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary outline-none hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
        >
          View all stories
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div
        className={cn(
          "mt-8 grid gap-6",
          rest.length > 0 && "lg:grid-cols-[1.15fr_1fr]",
        )}
      >
        <FeaturedLeadCard post={lead} />

        {rest.length > 0 && (
          <div className="flex flex-col gap-6">
            {rest.map((post) => (
              <FeaturedCompactCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturedLeadCard({ post }: { post: BlogListItem }) {
  const href = `/blog/${post.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card text-card-foreground shadow-sm transition-all duration-300 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block outline-none">
        <BlogCover
          src={post.featuredImage}
          alt={post.title}
          category={post.category}
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="aspect-[16/10] w-full lg:aspect-[16/9]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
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

        <h3 className="mt-4 font-serif text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl lg:text-[2.1rem]">
          <Link
            href={href}
            className="rounded-sm outline-none transition-colors group-hover:text-primary focus-visible:text-primary focus-visible:underline focus-visible:underline-offset-4"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-3 line-clamp-3 text-[0.95rem] leading-7 text-muted-foreground">
          {post.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-5 [margin-top:1.5rem]">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-9">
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
            className="size-4.5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

function FeaturedCompactCard({ post }: { post: BlogListItem }) {
  const href = `/blog/${post.slug}`;

  return (
    <article className="group grid flex-1 grid-cols-[7.5rem_1fr] overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/10 sm:grid-cols-[12rem_1fr]">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block min-h-[9.5rem] outline-none"
      >
        <BlogCover
          src={post.featuredImage}
          alt={post.title}
          category={post.category}
          sizes="(max-width: 640px) 120px, 192px"
          className="absolute inset-0 h-full w-full"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.7rem] text-muted-foreground">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-medium",
              CATEGORY_STYLES[post.category].soft,
            )}
          >
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" aria-hidden="true" />
            {post.readingTime} min
          </span>
        </div>

        <h3 className="mt-2.5 font-serif text-base leading-snug font-semibold tracking-tight text-balance sm:text-lg">
          <Link
            href={href}
            className="line-clamp-2 rounded-sm outline-none transition-colors group-hover:text-primary focus-visible:text-primary focus-visible:underline focus-visible:underline-offset-4"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-1.5 hidden text-xs leading-5 text-muted-foreground sm:line-clamp-2">
          {post.description}
        </p>

        <p className="mt-auto pt-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">{post.author}</span>
          <span aria-hidden="true"> · </span>
          {formatDate(post.publishedAt ?? post.createdAt)}
        </p>
      </div>
    </article>
  );
}
