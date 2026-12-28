import { Suspense } from "react";
import { Sparkles } from "lucide-react";

import { HeroFilters } from "@/components/blog/hero-filters";
import { HeroFiltersSkeleton } from "@/components/blog/skeletons";
import { SITE_TAGLINE } from "@/lib/constants";

/**
 * Static hero section (part of the prerendered shell).
 * Only the interactive search + category filters stream behind Suspense
 * because they read the URL's search params.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/60">
      {/* Decorative background */}
      <div
        className="bg-grid mask-fade-bottom absolute inset-0 -z-10 opacity-70"
        aria-hidden="true"
      />
      <div
        className="animate-float-slow absolute -top-32 -right-24 -z-10 size-[26rem] rounded-full bg-primary/25 blur-3xl dark:bg-primary/20"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-40 -left-24 -z-10 size-[22rem] rounded-full bg-amber-400/20 blur-3xl dark:bg-fuchsia-500/10"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-20 sm:pb-16 lg:px-8 lg:pt-24 lg:pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />
            A publication for modern builders
          </p>

          <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Ideas, stories &amp; craft for{" "}
            <span className="bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text italic text-transparent dark:from-indigo-300 dark:via-violet-300 dark:to-fuchsia-300">
              modern builders.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {SITE_TAGLINE}. Practical, deeply researched writing on engineering,
            design, productivity and career growth — published regularly.
          </p>
        </div>

        <div className="mx-auto mt-9 max-w-3xl">
          <Suspense fallback={<HeroFiltersSkeleton />}>
            <HeroFilters />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
