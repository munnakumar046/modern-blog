import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Builds the href for a given page number (server component friendly). */
  buildHref: (page: number) => string;
  className?: string;
  ariaLabel?: string;
}

type PageToken = number | "ellipsis-start" | "ellipsis-end";

function getPageTokens(current: number, total: number): PageToken[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", total];
  }

  if (current >= total - 3) {
    return [1, "ellipsis-start", total - 4, total - 3, total - 2, total - 1, total];
  }

  return [
    1,
    "ellipsis-start",
    current - 1,
    current,
    current + 1,
    "ellipsis-end",
    total,
  ];
}

const ITEM_BASE =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const ITEM_INACTIVE =
  "border-border/80 bg-card text-foreground hover:border-primary/30 hover:bg-muted";
const ITEM_DISABLED =
  "pointer-events-none border-border/60 bg-card/50 text-muted-foreground/50";

/** Accessible, link-based pagination that works in Server Components. */
export function Pagination({
  page,
  totalPages,
  buildHref,
  className,
  ariaLabel = "Pagination",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const tokens = getPageTokens(safePage, totalPages);

  return (
    <nav aria-label={ariaLabel} className={cn("flex justify-center", className)}>
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {safePage > 1 ? (
            <Link
              href={buildHref(safePage - 1)}
              aria-label="Go to previous page"
              className={cn(ITEM_BASE, ITEM_INACTIVE)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(ITEM_BASE, ITEM_DISABLED)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </span>
          )}
        </li>

        {tokens.map((token) =>
          typeof token === "number" ? (
            <li key={token}>
              <Link
                href={buildHref(token)}
                aria-label={`Go to page ${token}`}
                aria-current={token === safePage ? "page" : undefined}
                className={cn(
                  ITEM_BASE,
                  token === safePage
                    ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : ITEM_INACTIVE,
                )}
              >
                {token}
              </Link>
            </li>
          ) : (
            <li key={token} aria-hidden="true">
              <span className="inline-flex size-9 items-center justify-center text-sm text-muted-foreground">
                …
              </span>
            </li>
          ),
        )}

        <li>
          {safePage < totalPages ? (
            <Link
              href={buildHref(safePage + 1)}
              aria-label="Go to next page"
              className={cn(ITEM_BASE, ITEM_INACTIVE)}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(ITEM_BASE, ITEM_DISABLED)}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
