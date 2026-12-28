"use client";

import { useRef, useState, type Ref } from "react";
import { Plus, Tag, X } from "lucide-react";
import { toast } from "sonner";

import { MAX_TAGS, MAX_TAG_LENGTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface TagsInputProps {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  onBlur?: () => void;
  disabled?: boolean;
  placeholder?: string;
  ref?: Ref<HTMLInputElement>;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

function cleanTag(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Accessible tag editor used for the post's `tags` array.
 * Type a tag and press Enter (or comma) to add it; Backspace on an empty
 * input removes the last tag. Values stay normalized and de-duplicated.
 */
export function TagsInput({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  placeholder = "Add a tag and press Enter…",
  ref,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: TagsInputProps) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Merge our local ref (used for focus management) with the ref that
  // shadcn's <FormControl /> injects for focus-on-error.
  function setInputRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  }

  function commitDraft(): void {
    const tag = cleanTag(draft);
    if (!tag) {
      setDraft("");
      return;
    }

    if (tag.length > MAX_TAG_LENGTH) {
      toast.error(`Tags can be at most ${MAX_TAG_LENGTH} characters long.`);
      return;
    }

    if (value.includes(tag)) {
      setDraft("");
      return;
    }

    if (value.length >= MAX_TAGS) {
      toast.warning(`You can add up to ${MAX_TAGS} tags per post.`);
      return;
    }

    onChange([...value, tag]);
    setDraft("");
  }

  function removeTag(index: number): void {
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Enter" || event.key === ",") {
      // Keep Enter from submitting the surrounding form.
      event.preventDefault();
      commitDraft();
      return;
    }

    if (event.key === "Backspace" && draft === "" && value.length > 0) {
      event.preventDefault();
      removeTag(value.length - 1);
    }
  }

  const isFull = value.length >= MAX_TAGS;

  return (
    <div
      className={cn(
        "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        ariaInvalid &&
          "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
        disabled && "cursor-not-allowed opacity-50",
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag, index) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-primary/10 py-0.5 pr-1 pl-2 text-xs font-medium text-primary"
        >
          <Tag className="size-3" aria-hidden="true" />
          {tag}
          <button
            type="button"
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              removeTag(index);
            }}
            aria-label={`Remove tag ${tag}`}
            className="inline-flex size-4 items-center justify-center rounded-full text-primary/70 transition-colors hover:bg-primary/20 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}

      <div className="flex min-w-[8rem] flex-1 items-center gap-1">
        {!isFull && (
          <Plus className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <input
          ref={setInputRef}
          id={id}
          type="text"
          value={draft}
          disabled={disabled || isFull}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            commitDraft();
            onBlur?.();
          }}
          placeholder={isFull ? `Maximum of ${MAX_TAGS} tags reached` : placeholder}
          maxLength={MAX_TAG_LENGTH + 10}
          autoComplete="off"
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className="h-7 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
