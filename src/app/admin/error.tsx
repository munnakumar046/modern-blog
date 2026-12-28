"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, LayoutDashboard, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Error boundary for the admin section (rendered inside the admin shell).
 * Next.js 16.5 passes `retry()` to re-render the failed segment.
 */
export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[admin] Unexpected error:", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex min-h-[55vh] flex-col items-center justify-center rounded-3xl border border-destructive/20 bg-card px-6 py-16 text-center"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </div>
      <h2 className="mt-5 font-serif text-2xl font-semibold tracking-tight">
        Something went wrong in the dashboard
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        We couldn&apos;t load this page. This is usually temporary — check that
        the database is reachable and try again.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          size="lg"
          onClick={() => retry()}
          className="h-10 rounded-full px-5"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-10 rounded-full px-5"
        >
          <Link href="/admin">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
