import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AdminShell, AdminShellSkeleton } from "@/components/admin/admin-shell";
import { getSession } from "@/lib/auth/session";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: `%s | Admin — ${SITE_NAME}`,
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

/**
 * Admin section layout. The session is verified on the server BEFORE any
 * admin UI is rendered; the proxy redirect is only the first line of defence.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}

async function AdminGuard({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/login?next=/admin");
  }

  return (
    <AdminShell user={{ name: session.name, email: session.email }}>
      {children}
    </AdminShell>
  );
}
