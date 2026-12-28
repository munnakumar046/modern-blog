"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Root error boundary. Catches unexpected rendering/data errors on public
 * pages and offers a retry (Next.js 16 passes `retry`) plus a way home.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[app] Unexpected error:", error);
  }, [error]);

  return (
    <main
      role="alert"
      className="flex min-h-svh flex-1 flex-col items-center justify-center bg-background px-4 py-20 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </div>
      <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-destructive uppercase">
        Something went wrong
      </p>
      <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        We couldn&apos;t load this page
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
        An unexpected error interrupted things. It&apos;s usually temporary —
        try again in a moment, or head back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
          <Link href="/">
            <Home className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
      </div>
    </main>
  );
}
