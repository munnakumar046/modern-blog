import Link from "next/link";
import { ArrowLeft, BookOpenText, Home } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Shared 404 content used by the root and public not-found boundaries. */
export function NotFoundContent() {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text font-serif text-[7rem] leading-none font-semibold tracking-tighter text-transparent italic sm:text-[9rem] dark:from-indigo-300 dark:via-violet-300 dark:to-fuchsia-300">
        404
      </p>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        This page has gone missing
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
        The article you&apos;re looking for may have been unpublished, moved, or
        never existed. Let&apos;s get you back to something worth reading.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="h-10 rounded-full px-5">
          <Link href="/">
            <Home className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-10 rounded-full px-5"
        >
          <Link href="/#latest">
            <BookOpenText className="size-4" aria-hidden="true" />
            Browse all articles
          </Link>
        </Button>
      </div>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Return to the homepage
      </Link>
    </div>
  );
}
