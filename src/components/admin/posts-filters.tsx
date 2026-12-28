"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildFilterUrl,
  parseAdminBlogQuery,
} from "@/lib/blog-query";
import { BLOG_CATEGORIES, BLOG_STATUSES } from "@/lib/constants";

const SEARCH_DEBOUNCE_MS = 350;

/**
 * Admin table filters (search + status + category).
 * State lives in the URL so filtered views can be bookmarked and survive
 * refreshes after publish/delete actions.
 */
export function PostsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();

  const {
    q: activeQuery,
    status: activeStatus,
    category: activeCategory,
  } = parseAdminBlogQuery(Object.fromEntries(searchParams.entries()));

  const [query, setQuery] = useState(activeQuery);
  const [previousActiveQuery, setPreviousActiveQuery] = useState(activeQuery);

  // Keep the input in sync when the URL changes externally (clear button,
  // back/forward navigation, sidebar link).
  if (activeQuery !== previousActiveQuery) {
    setPreviousActiveQuery(activeQuery);
    setQuery(activeQuery);
  }

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === activeQuery) return;

    const timeout = setTimeout(() => {
      router.replace(
        buildFilterUrl(pathname, currentQuery, { q: trimmed || null }),
        { scroll: false },
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [query, activeQuery, currentQuery, pathname, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = query.trim();
    router.replace(
      buildFilterUrl(pathname, currentQuery, { q: trimmed || null }),
      { scroll: false },
    );
  }

  function handleClear(): void {
    setQuery("");
    router.replace(
      buildFilterUrl(pathname, currentQuery, {
        q: null,
        status: null,
        category: null,
      }),
      { scroll: false },
    );
  }

  const hasActiveFilters = Boolean(activeQuery || activeStatus || activeCategory);
  const statusLabel =
    activeStatus === "published"
      ? "Published"
      : activeStatus === "draft"
        ? "Drafts"
        : "All statuses";
  const categoryLabel = activeCategory || "All categories";

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      aria-label="Filter posts"
      className="flex flex-col gap-3 lg:flex-row lg:items-center"
    >
      <div className="relative min-w-0 flex-1">
        <label htmlFor="admin-post-search" className="sr-only">
          Search posts
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="admin-post-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by title, slug, tag or author…"
          autoComplete="off"
          maxLength={100}
          className="h-10 rounded-xl pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search text"
            className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <div>
          <label htmlFor="admin-status-filter" className="sr-only">
            Filter by status
          </label>
          <Select
            value={activeStatus || "all"}
            onValueChange={(value) =>
              router.replace(
                buildFilterUrl(pathname, currentQuery, {
                  status: value === "all" ? null : value,
                }),
                { scroll: false },
              )
            }
          >
            <SelectTrigger
              id="admin-status-filter"
              className="h-10 w-full min-w-32 rounded-xl sm:w-36"
            >
              <Filter className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="All statuses">{statusLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {BLOG_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status === "published" ? "Published" : "Drafts"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label htmlFor="admin-category-filter" className="sr-only">
            Filter by category
          </label>
          <Select
            value={activeCategory || "all"}
            onValueChange={(value) =>
              router.replace(
                buildFilterUrl(pathname, currentQuery, {
                  category: value === "all" ? null : value,
                }),
                { scroll: false },
              )
            }
          >
            <SelectTrigger
              id="admin-category-filter"
              className="h-10 w-full min-w-36 rounded-xl sm:w-44"
            >
              <SelectValue placeholder="All categories">{categoryLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {BLOG_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={handleClear}
            className="col-span-2 h-10 rounded-xl px-3 sm:col-span-1"
          >
            <X className="size-4" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
