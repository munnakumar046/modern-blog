import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

/**
 * Markdown renderer for blog content.
 *
 * Security: raw HTML is NOT rendered (react-markdown escapes it by default and
 * we never enable `rehype-raw`), so user-supplied content cannot inject
 * scripts. External links open in a new tab with `noopener noreferrer`.
 */

const REMARK_PLUGINS = [remarkGfm];

const COMPONENTS: Components = {
  a({ href, children, node, ...props }) {
    void node;
    const isExternal =
      typeof href === "string" && /^https?:\/\//i.test(href);

    return (
      <a
        href={href}
        {...props}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer nofollow" }
          : {})}
      >
        {children}
      </a>
    );
  },
};

interface MarkdownProps {
  content: string;
  className?: string;
}

export function Markdown({ content, className }: MarkdownProps) {
  return (
    <div className={cn("article-prose", className)}>
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
