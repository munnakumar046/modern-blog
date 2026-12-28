import Image from "next/image";
import { Newspaper } from "lucide-react";

import { CATEGORY_STYLES, type BlogCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface BlogCoverProps {
  /** Remote image URL, or null to render a branded gradient fallback. */
  src: string | null;
  alt: string;
  category: BlogCategory;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Cover image renderer used by cards, the article header and the editor
 * preview. Uses next/image for remote images and a category-colored gradient
 * placeholder when a post has no featured image.
 */
export function BlogCover({
  src,
  alt,
  category,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
}: BlogCoverProps) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-muted", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-linear-to-br",
        CATEGORY_STYLES[category].gradient,
        className,
      )}
    >
      <div className="bg-grid absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="relative flex flex-col items-center gap-1.5 text-white/90">
        <Newspaper className="size-8" aria-hidden="true" />
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em]">
          {category}
        </span>
      </div>
    </div>
  );
}
