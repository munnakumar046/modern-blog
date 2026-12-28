"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { logoutAction } from "@/actions/auth.actions";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  user: { name: string; email: string };
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/posts", label: "All posts", icon: FileText, exact: false },
  { href: "/admin/posts/new", label: "New post", icon: PlusCircle, exact: true },
] as const;

function isNavActive(
  pathname: string,
  href: string,
  exact: boolean,
): boolean {
  if (exact) return pathname === href;
  if (href === "/admin/posts") {
    return pathname === "/admin/posts" || pathname.startsWith("/admin/posts/")
      ? !pathname.startsWith("/admin/posts/new")
      : false;
  }
  return pathname.startsWith(href);
}

function getPageMeta(pathname: string): { title: string; description: string } {
  if (pathname === "/admin") {
    return {
      title: "Dashboard",
      description: "Overview of your publication and recent activity.",
    };
  }
  if (pathname === "/admin/posts/new") {
    return {
      title: "Write a new post",
      description: "Draft, preview and publish a new article.",
    };
  }
  if (/^\/admin\/posts\/[^/]+\/edit$/.test(pathname)) {
    return {
      title: "Edit post",
      description: "Update the content, metadata or visibility of this article.",
    };
  }
  if (pathname === "/admin/posts") {
    return {
      title: "All posts",
      description: "Search, filter, publish and manage every article.",
    };
  }
  return { title: "Admin", description: "Manage your blog." };
}

/**
 * Responsive admin chrome: fixed sidebar on desktop, slide-over navigation on
 * mobile, and a top bar with the current page title. The signed-in user is
 * resolved on the server (see `app/admin/layout.tsx`).
 */
export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, startLogout] = useTransition();
  const pageMeta = getPageMeta(pathname);

  function handleLogout() {
    startLogout(async () => {
      const result = await logoutAction();
      if (result.success) {
        setMobileOpen(false);
        toast.success(result.message);
        router.replace("/login");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="min-h-svh bg-muted/25">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <SidebarContent
          pathname={pathname}
          user={user}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex min-h-svh flex-col lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-lg lg:hidden"
                aria-label="Open admin navigation"
              >
                <Menu className="size-4.5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Admin navigation</SheetTitle>
                <SheetDescription>
                  Navigate the admin dashboard and sign out.
                </SheetDescription>
              </SheetHeader>
              <SidebarContent
                pathname={pathname}
                user={user}
                isLoggingOut={isLoggingOut}
                onLogout={handleLogout}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {pageMeta.title}
            </h1>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {pageMeta.description}
            </p>
          </div>

          <ThemeToggle />
          <Button
            asChild
            variant="outline"
            size="lg"
            className="hidden h-9 rounded-full px-3.5 sm:inline-flex"
          >
            <Link href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" aria-hidden="true" />
              View site
            </Link>
          </Button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

interface SidebarContentProps {
  pathname: string;
  user: { name: string; email: string };
  isLoggingOut: boolean;
  onLogout: () => void;
  onNavigate?: () => void;
}

function SidebarContent({
  pathname,
  user,
  isLoggingOut,
  onLogout,
  onNavigate,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 border-b border-sidebar-border px-5">
        <Logo href="/" />
        <Badge
          variant="secondary"
          className="rounded-full bg-sidebar-accent text-[0.65rem] font-semibold tracking-wide text-sidebar-accent-foreground uppercase"
        >
          Admin
        </Badge>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pt-2 pb-2 text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          Manage
        </p>
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(pathname, item.href, item.exact);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="size-4.5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}

        <Separator className="my-4 bg-sidebar-border" />

        <p className="px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          Shortcuts
        </p>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
        >
          <ExternalLink className="size-4.5" aria-hidden="true" />
          Public site
        </Link>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/60 p-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
              {user.name}
              <ShieldCheck
                className="size-3.5 shrink-0 text-sidebar-primary"
                aria-hidden="true"
              />
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="mt-2 h-10 w-full justify-start rounded-xl text-sidebar-foreground/80 hover:bg-destructive/10 hover:text-destructive"
        >
          {isLoggingOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          {isLoggingOut ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}

/** Streaming placeholder shown while the admin session is verified. */
export function AdminShellSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading admin"
      className="min-h-svh bg-muted/25"
    >
      <div className="fixed inset-y-0 left-0 hidden w-72 flex-col gap-4 border-r border-sidebar-border bg-sidebar p-5 lg:flex">
        <Skeleton className="h-9 w-40" />
        <div className="mt-6 space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
        <div className="mt-auto space-y-2">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
      <div className="flex min-h-svh flex-col lg:pl-72">
        <div className="flex h-16 items-center gap-3 border-b border-border/60 px-4 sm:px-6 lg:px-8">
          <Skeleton className="size-8 rounded-lg lg:hidden" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
      <span className="sr-only">Loading admin…</span>
    </div>
  );
}
