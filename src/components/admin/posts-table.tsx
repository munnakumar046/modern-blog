"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  ExternalLink,
  FilePenLine,
  FileText,
  Globe2,
  Loader2,
  MoreHorizontal,
  PlusCircle,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteBlogAction,
  setBlogStatusAction,
} from "@/actions/blog.actions";
import { BlogCover } from "@/components/blog/blog-cover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORY_STYLES, type BlogStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogListItem } from "@/types/blog";

interface PostsTableProps {
  posts: BlogListItem[];
  /** Current table page; used to step back after deleting the last row. */
  page?: number;
  /** Total number of posts matching the current filters (for the caption). */
  total?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Optional link shown in the empty state. */
  emptyAction?: { href: string; label: string };
}

/**
 * Management table for blog posts (desktop) with a stacked card list on
 * mobile. Supports quick publish/unpublish with a Switch and permanent
 * deletion behind an AlertDialog confirmation.
 */
export function PostsTable({
  posts,
  page = 1,
  total,
  emptyTitle = "No posts yet",
  emptyDescription = "Create your first article to see it here.",
  emptyAction = { href: "/admin/posts/new", label: "Write a new post" },
}: PostsTableProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleToggleStatus(
    post: BlogListItem,
    checked: boolean,
  ): Promise<void> {
    const nextStatus: BlogStatus = checked ? "published" : "draft";
    setBusyId(post.id);

    try {
      const result = await setBlogStatusAction({
        id: post.id,
        status: nextStatus,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Could not update the post status. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(): Promise<void> {
    const target = deleteTarget;
    if (!target || isDeleting) return;

    setIsDeleting(true);

    try {
      const result = await deleteBlogAction(target.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setDeleteTarget(null);

      // If we just removed the last row on a page beyond page 1, go back one
      // page so the user doesn't land on an empty table.
      if (posts.length === 1 && page > 1) {
        router.replace(`/admin/posts?page=${page - 1}`);
      }

      startTransition(() => router.refresh());
    } catch {
      toast.error("Could not delete the post. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (posts.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-border bg-card/60 p-0 ring-0">
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FileText className="size-6" aria-hidden="true" />
          </div>
          <h3 className="mt-5 font-serif text-2xl font-semibold tracking-tight">
            {emptyTitle}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            {emptyDescription}
          </p>
          <Button asChild size="lg" className="mt-6 h-10 rounded-full px-5">
            <Link href={emptyAction.href}>
              <PlusCircle className="size-4" aria-hidden="true" />
              {emptyAction.label}
            </Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 ring-0">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="h-11 pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Post
                </TableHead>
                <TableHead className="h-11 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Category
                </TableHead>
                <TableHead className="h-11 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Published
                </TableHead>
                <TableHead className="h-11 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Updated
                </TableHead>
                <TableHead className="h-11 pr-5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => {
                const isPublished = post.status === "published";
                const isBusy = busyId === post.id;

                return (
                  <TableRow key={post.id} className="group/row">
                    <TableCell className="max-w-[22rem] py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <BlogCover
                          src={post.featuredImage}
                          alt=""
                          category={post.category}
                          sizes="64px"
                          className="h-12 w-16 shrink-0 rounded-lg border border-border/60"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/admin/posts/${post.id}/edit`}
                              className="line-clamp-2 rounded-sm text-sm font-medium leading-snug outline-none hover:text-primary hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                              {post.title}
                            </Link>
                            {post.featured && (
                              <Star
                                className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
                                aria-label="Featured post"
                              />
                            )}
                          </div>
                          <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                            /blog/{post.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-medium",
                          CATEGORY_STYLES[post.category].soft,
                        )}
                      >
                        {post.category}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3">
                      <div className="flex items-center gap-2.5">
                        <Switch
                          checked={isPublished}
                          disabled={isBusy}
                          onCheckedChange={(checked) =>
                            void handleToggleStatus(post, checked)
                          }
                          aria-label={
                            isPublished
                              ? `Unpublish ${post.title}`
                              : `Publish ${post.title}`
                          }
                        />
                        <span
                          className={cn(
                            "text-xs font-medium whitespace-nowrap",
                            isPublished
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400",
                          )}
                        >
                          {isBusy ? (
                            <span className="inline-flex items-center gap-1">
                              <Loader2
                                className="size-3 animate-spin"
                                aria-hidden="true"
                              />
                              Saving…
                            </span>
                          ) : isPublished ? (
                            "Published"
                          ) : (
                            "Draft"
                          )}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="py-3 text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(post.updatedAt)}
                    </TableCell>

                    <TableCell className="py-3 pr-5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for ${post.title}`}
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Manage post</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/posts/${post.id}/edit`}>
                              <FilePenLine className="size-4" aria-hidden="true" />
                              Edit post
                            </Link>
                          </DropdownMenuItem>
                          {isPublished && (
                            <DropdownMenuItem asChild>
                              <Link
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink
                                  className="size-4"
                                  aria-hidden="true"
                                />
                                View live post
                              </Link>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            disabled={isBusy}
                            onSelect={() =>
                              void handleToggleStatus(post, !isPublished)
                            }
                          >
                            {isPublished ? (
                              <Upload className="size-4" aria-hidden="true" />
                            ) : (
                              <Globe2 className="size-4" aria-hidden="true" />
                            )}
                            {isPublished ? "Move to drafts" : "Publish now"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => setDeleteTarget(post)}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                            Delete post
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <ul className="divide-y divide-border/60 md:hidden">
          {posts.map((post) => {
            const isPublished = post.status === "published";
            const isBusy = busyId === post.id;

            return (
              <li key={post.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <BlogCover
                    src={post.featuredImage}
                    alt=""
                    category={post.category}
                    sizes="64px"
                    className="h-14 w-[4.5rem] shrink-0 rounded-lg border border-border/60"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="line-clamp-2 rounded-sm text-sm font-semibold leading-snug outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-1 truncate font-mono text-[0.7rem] text-muted-foreground">
                      /blog/{post.slug}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[0.7rem] font-medium",
                          CATEGORY_STYLES[post.category].soft,
                        )}
                      >
                        {post.category}
                      </Badge>
                      <span className="text-[0.7rem] text-muted-foreground">
                        Updated {formatDate(post.updatedAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <label className="flex items-center gap-2.5 text-xs font-medium">
                    <Switch
                      checked={isPublished}
                      disabled={isBusy}
                      onCheckedChange={(checked) =>
                        void handleToggleStatus(post, checked)
                      }
                      aria-label={
                        isPublished
                          ? `Unpublish ${post.title}`
                          : `Publish ${post.title}`
                      }
                    />
                    <span
                      className={cn(
                        isPublished
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400",
                      )}
                    >
                      {isBusy
                        ? "Saving…"
                        : isPublished
                          ? "Published"
                          : "Draft"}
                    </span>
                  </label>

                  <div className="flex items-center gap-1">
                    <Button
                      asChild
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${post.title}`}
                    >
                      <Link href={`/admin/posts/${post.id}/edit`}>
                        <FilePenLine className="size-4" />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeleteTarget(post)}
                      aria-label={`Delete ${post.title}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {typeof total === "number" && (
          <div className="border-t border-border/60 bg-muted/20 px-5 py-3 text-xs text-muted-foreground">
            Showing <span className="font-medium text-foreground">{posts.length}</span>{" "}
            of <span className="font-medium text-foreground">{total}</span>{" "}
            {total === 1 ? "post" : "posts"}
          </div>
        )}
      </Card>

      {/* Delete confirmation */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                “{deleteTarget?.title}”
              </span>{" "}
              will be permanently removed from the database and the public site.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={(event) => {
                // Keep the dialog open while the request is in flight.
                event.preventDefault();
                void handleDelete();
              }}
              className="bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:text-white"
            >
              {isDeleting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {isDeleting ? "Deleting…" : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
