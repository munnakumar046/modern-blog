"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildFilterUrl,
  isValidCategory,
  parsePublicBlogQuery,
} from "@/lib/blog-query";
import { BLOG_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 350;

/**
 * Interactive part of the hero: search box + category pills.
 *
 * State lives in the URL (`?q=&category=`), so results are shareable and
 * survive refreshes/back navigation. The input keeps a local value for instant
 * feedback and debounces navigation while typing.
 */
export function HeroFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();

  // Reuse the exact same parsing rules as the server page.
  const { q: activeQuery, category: activeCategory } = parsePublicBlogQuery(
    Object.fromEntries(searchParams.entries()),
  );

  const [query, setQuery] = useState(activeQuery);
  const [previousActiveQuery, setPreviousActiveQuery] = useState(activeQuery);

  // Adjust local input state when the URL changes externally (back/forward,
  // "clear filters" links, footer topic links) — recommended React pattern
  // instead of syncing state inside an effect.
  if (activeQuery !== previousActiveQuery) {
    setPreviousActiveQuery(activeQuery);
    setQuery(activeQuery);
  }

  // Debounced search: push the trimmed query into the URL after typing stops.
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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.replace(buildFilterUrl(pathname, currentQuery, { q: trimmed || null }), {
      scroll: false,
    });
  }

  function handleClear() {
    setQuery("");
    router.replace(
      buildFilterUrl(pathname, currentQuery, { q: null, category: null }),
      { scroll: false },
    );
  }

  const hasActiveFilters = Boolean(activeQuery || activeCategory);

  return (
    <div className="space-y-6">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative mx-auto flex max-w-2xl items-center"
      >
        <label htmlFor="blog-search" className="sr-only">
          Search articles
        </label>
        <Search
          className="pointer-events-none absolute left-4.5 size-4.5 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="blog-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search articles, topics or authors…"
          autoComplete="off"
          maxLength={100}
          className="h-13 rounded-full border-border/80 bg-card pr-28 pl-12 text-base shadow-lg shadow-primary/5 transition-shadow placeholder:text-muted-foreground/80 focus-visible:shadow-xl focus-visible:shadow-primary/10 [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search text"
            className="absolute right-24 flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
        <Button
          type="submit"
          size="lg"
          className="absolute right-1.5 h-10 rounded-full px-5 shadow-sm shadow-primary/25"
        >
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="mr-1 hidden text-xs font-medium tracking-wide text-muted-foreground uppercase sm:inline">
          Browse
        </span>
        <CategoryPill
          href={buildFilterUrl(pathname, currentQuery, { category: null })}
          active={activeCategory === ""}
        >
          All stories
        </CategoryPill>
        {BLOG_CATEGORIES.map((category) => (
          <CategoryPill
            key={category}
            href={buildFilterUrl(pathname, currentQuery, {
              category: isValidCategory(category) ? category : null,
            })}
            active={activeCategory === category}
          >
            {category}
          </CategoryPill>
        ))}
      </div>

      {hasActiveFilters && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}

function CategoryPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
          : "border-border/70 bg-card/70 text-muted-foreground hover:-translate-y-0.5 hover:border-primary/30 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
