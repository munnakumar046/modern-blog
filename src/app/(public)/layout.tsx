import { Suspense, type ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

/**
 * Static placeholder shown while the navbar's URL-dependent active state
 * streams in. Keeping the same height prevents layout shift.
 */
function NavbarFallback() {
  return (
    <header
      aria-hidden="true"
      className="sticky top-0 z-50 h-16 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
    />
  );
}

/**
 * Public site chrome (navbar + footer). The admin dashboard and login page
 * live outside this route group and use their own layouts.
 *
 * The navbar reads `usePathname()` to highlight the active link, so it is
 * wrapped in Suspense. Without that boundary, on-demand revalidation of the
 * statically prerendered blog pages fails with a `CLIENT_HOOK_DYNAMIC` bailout.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main-content"
        className="sr-only z-100 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Skip to content
      </a>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
