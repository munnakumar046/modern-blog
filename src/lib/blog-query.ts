import { BLOG_CATEGORIES, BLOG_STATUSES, type BlogCategory, type BlogStatus } from "@/lib/constants";

/** A single search param value from `PageProps` (Next.js can pass arrays). */
export function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function isValidCategory(value: string): value is BlogCategory {
  return (BLOG_CATEGORIES as readonly string[]).includes(value);
}

export function isValidStatus(value: string): value is BlogStatus {
  return (BLOG_STATUSES as readonly string[]).includes(value);
}

export function parsePage(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export interface ParsedPublicQuery {
  q: string;
  category: string;
  page: number;
}

export interface ParsedAdminQuery extends ParsedPublicQuery {
  status: string;
}

type SearchParamsRecord = Record<string, string | string[] | undefined>;

/** Validate and clamp public listing search params. */
export function parsePublicBlogQuery(params: SearchParamsRecord): ParsedPublicQuery {
  const q = firstParam(params.q).trim().slice(0, 100);
  const rawCategory = firstParam(params.category).trim();
  const category = isValidCategory(rawCategory) ? rawCategory : "";
  const page = parsePage(firstParam(params.page));

  return { q, category, page };
}

/** Validate and clamp admin table search params. */
export function parseAdminBlogQuery(params: SearchParamsRecord): ParsedAdminQuery {
  const base = parsePublicBlogQuery(params);
  const rawStatus = firstParam(params.status).trim();
  const status = isValidStatus(rawStatus) ? rawStatus : "";

  return { ...base, status };
}

/**
 * Build a URL by merging `updates` into the current query string.
 * Empty values remove the key. By default the page is reset to 1.
 * Works in both Server and Client Components.
 */
export function buildFilterUrl(
  pathname: string,
  currentQuery: string,
  updates: Record<string, string | null | undefined>,
  options: { resetPage?: boolean } = {},
): string {
  const { resetPage = true } = options;
  const params = new URLSearchParams(currentQuery);

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  if (resetPage) {
    params.delete("page");
  }

  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}
