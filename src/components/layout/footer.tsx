import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, LogIn, PlusCircle } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { BLOG_CATEGORIES, SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#featured", label: "Featured stories" },
  { href: "/#latest", label: "Latest articles" },
] as const;

const ADMIN_LINKS = [
  { href: "/login", label: "Admin sign in", icon: LogIn },
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/posts/new", label: "Write a post", icon: PlusCircle },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <Logo />
            <p className="text-sm leading-6 text-muted-foreground">
              {SITE_DESCRIPTION}
            </p>
          </div>

          <nav aria-label="Explore">
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Topics">
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              Topics
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
              {BLOG_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/?category=${encodeURIComponent(category)}#latest`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Admin">
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              Admin
            </h2>
            <ul className="mt-4 space-y-2.5">
              {ADMIN_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <link.icon className="size-3.5" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {SITE_NAME}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Built with Next.js, MongoDB &amp; Tailwind CSS
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
