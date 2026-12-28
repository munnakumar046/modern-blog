import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  Briefcase,
  CalendarDays,
  Clock,
  Mail,
  RefreshCw,
  Tag,
} from "lucide-react";

import { BlogCover } from "@/components/blog/blog-cover";
import { Markdown } from "@/components/blog/markdown";
import { RelatedPosts } from "@/components/blog/related-posts";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  getPublishedBlogBySlug,
  getPublishedSitemapEntries,
  getRelatedBlogs,
} from "@/lib/blogs";
import { CATEGORY_STYLES, SITE_NAME, SITE_URL } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface BlogPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-render every published post at build time (cacheComponents requires ≥ 1). */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const entries = await getPublishedSitemapEntries();

  if (entries.length === 0) {
    // Fallback so the build never fails on an empty database. The page simply
    // renders a 404 for this placeholder slug.
    return [{ slug: "__placeholder__" }];
  }

  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);

  if (!post) {
    return {
      title: "Article not found",
      robots: { index: false, follow: false },
    };
  }

  const path = `/blog/${post.slug}`;
  const images = post.featuredImage
    ? [{ url: post.featuredImage, alt: post.title }]
    : undefined;

  return {
    title: post.title,
    description: post.description,
    keywords: [post.category, ...post.tags],
    authors: [{ name: post.author }],
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      siteName: SITE_NAME,
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt ?? post.createdAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      section: post.category,
      tags: post.tags,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.featuredImage ? [post.featuredImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedBlogs(post.id, post.category);
  const postUrl = `${SITE_URL}/blog/${post.slug}`;
  const publishedDate = post.publishedAt ?? post.createdAt;
  const wasUpdated =
    new Date(post.updatedAt).getTime() - new Date(publishedDate).getTime() >
    24 * 60 * 60 * 1000;

  const shareTargets = [
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(post.title)}`,
      icon: AtSign,
    },
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`,
      icon: Briefcase,
    },
    {
      label: "Share by email",
      href: `mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(`I thought you might enjoy this article: ${postUrl}`)}`,
      icon: Mail,
    },
  ] as const;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    ...(post.featuredImage ? { image: [post.featuredImage] } : {}),
    datePublished: publishedDate,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    articleSection: post.category,
    keywords: post.tags.join(", "),
    timeRequired: `PT${post.readingTime}M`,
    inLanguage: "en-US",
  };

  return (
    <article>
      {/* Structured data for rich search results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Article header */}
      <header className="relative isolate overflow-hidden border-b border-border/60">
        <div
          className="bg-grid mask-fade-bottom absolute inset-0 -z-10 opacity-60"
          aria-hidden="true"
        />
        <div
          className="absolute -top-40 right-0 -z-10 size-[24rem] rounded-full bg-primary/20 blur-3xl dark:bg-primary/15"
          aria-hidden="true"
        />

        <div className="mx-auto max-w-4xl px-4 pt-8 pb-24 sm:px-6 lg:px-8 lg:pt-10 lg:pb-28">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="rounded-sm transition-colors hover:text-foreground"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/#latest"
                  className="rounded-sm transition-colors hover:text-foreground"
                >
                  Articles
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="truncate text-foreground" aria-current="page">
                {post.category}
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/?category=${encodeURIComponent(post.category)}#latest`}
              className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Badge
                variant="secondary"
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-xs font-medium",
                  CATEGORY_STYLES[post.category].soft,
                )}
              >
                {post.category}
              </Badge>
            </Link>
            {post.featured && (
              <Badge
                variant="outline"
                className="rounded-full border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
              >
                Featured
              </Badge>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3.5" aria-hidden="true" />
              {post.readingTime} min read
            </span>
          </div>

          <h1 className="mt-5 font-serif text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
            {post.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
                  {getInitials(post.author)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">{post.author}</p>
                <p className="text-xs text-muted-foreground">Author</p>
              </div>
            </div>

            <Separator
              orientation="vertical"
              className="hidden h-9 data-vertical:h-9 sm:block"
            />

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden="true" />
                <time dateTime={publishedDate}>
                  {formatDate(publishedDate)}
                </time>
              </span>
              {wasUpdated && (
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Updated{" "}
                  <time dateTime={post.updatedAt}>
                    {formatDate(post.updatedAt)}
                  </time>
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Cover image */}
      <div className="mx-auto -mt-14 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-muted shadow-2xl shadow-primary/10 sm:rounded-3xl">
          <BlogCover
            src={post.featuredImage}
            alt={post.title}
            category={post.category}
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="aspect-[16/9] w-full"
          />
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <Markdown content={post.content} />

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Tag className="size-4" aria-hidden="true" />
              Tags
            </span>
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/?q=${encodeURIComponent(tag)}#latest`}
                className="rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <Separator className="my-10" />

        {/* Share + back */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">Share this article</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Know someone who would find it useful?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {shareTargets.map((target) => (
              <Button
                key={target.label}
                asChild
                variant="outline"
                size="lg"
                className="h-9 rounded-full px-4"
              >
                <a
                  href={target.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={target.label}
                >
                  <target.icon className="size-3.5" aria-hidden="true" />
                  {target.label.replace("Share ", "")}
                </a>
              </Button>
            ))}
          </div>
        </div>

        {/* Author card */}
        <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:flex-row sm:items-center">
          <Avatar className="size-14">
            <AvatarFallback className="bg-linear-to-br from-indigo-500 to-fuchsia-500 text-base font-semibold text-white">
              {getInitials(post.author)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Written by
            </p>
            <p className="mt-1 font-serif text-xl font-semibold tracking-tight">
              {post.author}
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Writing about {post.category.toLowerCase()} and the craft of
              building thoughtful software.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-9 shrink-0 rounded-full px-4"
          >
            <Link href="/#latest">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All articles
            </Link>
          </Button>
        </div>
      </div>

      {/* Related posts */}
      <RelatedPosts posts={relatedPosts} />
    </article>
  );
}
