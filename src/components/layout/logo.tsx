import Link from "next/link";
import { BookOpenText } from "lucide-react";

import { SITE_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  /** Hide the wordmark and only render the mark. */
  iconOnly?: boolean;
}

export function Logo({ href = "/", className, iconOnly = false }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label={iconOnly ? `${SITE_NAME} home` : undefined}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <BookOpenText className="size-4.5" aria-hidden="true" />
      </span>
      {!iconOnly && (
        <span className="font-serif text-xl font-semibold tracking-tight">
          {SITE_NAME}
        </span>
      )}
    </Link>
  );
}
