import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FilePenLine,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { LoginForm, LoginFormSkeleton } from "@/components/auth/login-form";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth/session";
import { SITE_NAME } from "@/lib/constants";
import { sanitizeNextPath } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin sign in",
  description: "Sign in to manage posts on Modern Blog.",
  robots: { index: false, follow: false },
};

const HIGHLIGHTS = [
  {
    icon: FilePenLine,
    title: "Markdown editor with live preview",
    description: "Draft, preview and polish articles before they go live.",
  },
  {
    icon: Zap,
    title: "Instant publishing",
    description: "Publish or unpublish and the public site updates right away.",
  },
  {
    icon: ShieldCheck,
    title: "Secure admin sessions",
    description: "Signed, httpOnly session cookies with server-side authorization.",
  },
] as const;

/**
 * Admin sign-in page. Lives outside the public route group so it has its own
 * distraction-free layout.
 */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-indigo-700 via-violet-700 to-fuchsia-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
          aria-hidden="true"
        />
        <div
          className="animate-float-slow absolute -top-24 -right-24 size-96 rounded-full bg-fuchsia-400/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-20 size-96 rounded-full bg-indigo-400/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <Sparkles className="size-4.5" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight">
            {SITE_NAME}
          </span>
        </div>

        <div className="relative max-w-lg">
          <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
            Admin studio
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-[1.1] font-semibold tracking-tight text-balance xl:text-5xl">
            Write something worth reading.
          </h2>
          <p className="mt-5 text-base leading-7 text-white/75">
            Everything you need to draft, refine and publish stories for your
            audience — all in one calm, focused workspace.
          </p>

          <ul className="mt-9 space-y-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-sm leading-6 text-white/70">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/60">
          © 2026 {SITE_NAME}. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-svh flex-col bg-background">
        <header className="flex items-center justify-between gap-2 px-4 py-4 sm:px-8">
          <Logo />
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button
              asChild
              variant="ghost"
              size="lg"
              className="h-9 rounded-full px-3.5"
            >
              <Link href="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to blog
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">
            <div className="rounded-3xl border border-border/70 bg-card p-6 text-card-foreground shadow-xl shadow-primary/5 sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Admin access
              </span>
              <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Sign in with your administrator account to manage and publish
                articles.
              </p>

              <div className="mt-7">
                <Suspense fallback={<LoginFormSkeleton />}>
                  <LoginGate searchParams={searchParams} />
                </Suspense>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
              Administrator credentials are configured through environment
              variables and never stored in the database.
            </p>
          </div>
        </main>

        <footer className="px-4 py-6 text-center text-xs text-muted-foreground sm:px-8">
          Protected area — repeated failed sign-in attempts are rate limited.
        </footer>
      </div>
    </div>
  );
}

/**
 * Resolves `?next=` and double-checks the session on the server. Wrapped in
 * Suspense above because it reads runtime data (cookies + search params).
 */
async function LoginGate({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const [session, params] = await Promise.all([getSession(), searchParams]);
  const rawNext = params.next;
  const nextPath = sanitizeNextPath(
    typeof rawNext === "string" ? rawNext : undefined,
  );

  if (session?.role === "admin") {
    redirect(nextPath);
  }

  return <LoginForm nextPath={nextPath} />;
}
