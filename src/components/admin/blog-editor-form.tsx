"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Globe2,
  ImageIcon,
  Loader2,
  Save,
  Send,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { createBlogAction, updateBlogAction } from "@/actions/blog.actions";
import { Markdown } from "@/components/blog/markdown";
import { TagsInput } from "@/components/admin/tags-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BLOG_CATEGORIES,
  BLOG_STATUSES,
  LIMITS,
  MAX_TAGS,
  type BlogStatus,
} from "@/lib/constants";
import {
  countWords,
  estimateReadingTime,
  isHttpsUrl,
  slugify,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  blogFormSchema,
  normalizeTags,
  type BlogFormValues,
} from "@/lib/validations/blog";

interface BlogEditorFormProps {
  mode: "create" | "edit";
  /** Required in edit mode. */
  postId?: string;
  /** Saved slug of the post being edited (for the "view live" link). */
  liveSlug?: string | null;
  defaultValues: BlogFormValues;
}

const CONTENT_PLACEHOLDER = `Write your article in Markdown…

## A section heading

Regular paragraphs support **bold**, *italic*, [links](https://example.com) and \`inline code\`.

- Bullet lists
- Tables and task lists (GFM)

\`\`\`ts
const greeting = "Hello, world";
\`\`\`

> Blockquotes work too.`;

/**
 * Create / edit form for blog posts.
 * Client-side validation uses the same Zod schema as the Server Actions, which
 * re-validate every submission before writing to MongoDB.
 */
export function BlogEditorForm({
  mode,
  postId,
  liveSlug,
  defaultValues,
}: BlogEditorFormProps) {
  const router = useRouter();
  const [slugEdited, setSlugEdited] = useState(mode === "edit");

  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues,
    mode: "onTouched",
  });

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { isSubmitting },
  } = form;

  const title = useWatch({ control, name: "title" }) ?? "";
  const slug = useWatch({ control, name: "slug" }) ?? "";
  const description = useWatch({ control, name: "description" }) ?? "";
  const content = useWatch({ control, name: "content" }) ?? "";
  const featuredImage = useWatch({ control, name: "featuredImage" }) ?? "";
  const status = useWatch({ control, name: "status" }) ?? "draft";

  const isPublishing = status === "published";
  const wordCount = countWords(content);
  const readingTime = estimateReadingTime(content || " ");
  const coverPreviewUrl = isHttpsUrl(featuredImage.trim())
    ? featuredImage.trim()
    : null;

  function handleTitleChange(
    value: string,
    fieldOnChange: (value: string) => void,
  ): void {
    fieldOnChange(value);
    if (!slugEdited) {
      setValue("slug", slugify(value), { shouldDirty: true });
      // A stale "slug is too short" error from an earlier submit should clear
      // as soon as the auto-generated slug becomes valid.
      clearErrors("slug");
    }
  }

  function handleGenerateSlug(): void {
    if (!title.trim()) {
      toast.info("Add a title first and we'll build the slug for you.");
      return;
    }
    setSlugEdited(true);
    setValue("slug", slugify(title), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function onSubmit(values: BlogFormValues): Promise<void> {
    const payload: BlogFormValues = {
      ...values,
      tags: normalizeTags(values.tags),
      featuredImage: values.featuredImage.trim(),
    };

    try {
      const result =
        mode === "create"
          ? await createBlogAction(payload)
          : await updateBlogAction(postId ?? "", payload);

      if (!result.success) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (field in values && messages.length > 0) {
              setError(field as keyof BlogFormValues, {
                type: "server",
                message: messages[0],
              });
            }
          }
        }
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push("/admin/posts");
      router.refresh();
    } catch {
      toast.error("Something went wrong while saving. Please try again.");
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6"
        aria-label={mode === "create" ? "Create blog post" : "Edit blog post"}
      >
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 mb-1 rounded-full text-muted-foreground"
          >
            <Link href="/admin/posts">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to posts
            </Link>
          </Button>
          <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            {mode === "create" ? "Write a new post" : "Edit post"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Fill in the details below. You can save a draft now and publish whenever you're ready."
              : "Changes go live as soon as you save a published post."}
          </p>
        </div>

        {mode === "edit" && liveSlug && (
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-9 shrink-0 rounded-full px-4"
          >
            <Link href={`/blog/${liveSlug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" aria-hidden="true" />
              View live post
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <Card className="rounded-2xl border border-border/70 ring-0">
            <CardHeader className="px-5 sm:px-6">
              <CardTitle className="font-serif text-lg">Content</CardTitle>
              <CardDescription>
                The title, URL, summary and body of your article.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-5 sm:px-6">
              <FormField
                control={control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel htmlFor="title">Title</FormLabel>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {title.length}/{LIMITS.titleMax}
                      </span>
                    </div>
                    <FormControl>
                      <Input
                        id="title"
                        placeholder="e.g. Designing Calm Interfaces in a Noisy World"
                        maxLength={LIMITS.titleMax}
                        autoComplete="off"
                        className="h-11 rounded-xl text-base"
                        {...field}
                        onChange={(event) =>
                          handleTitleChange(event.target.value, field.onChange)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="slug">Slug</FormLabel>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <FormControl>
                        <Input
                          id="slug"
                          placeholder="designing-calm-interfaces"
                          autoComplete="off"
                          spellCheck={false}
                          className="h-10 flex-1 rounded-xl font-mono text-sm"
                          {...field}
                          onChange={(event) => {
                            setSlugEdited(true);
                            field.onChange(event);
                          }}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={handleGenerateSlug}
                        className="h-10 shrink-0 rounded-xl px-3.5"
                      >
                        <Wand2 className="size-4" aria-hidden="true" />
                        Generate from title
                      </Button>
                    </div>
                    <FormDescription>
                      Public URL:{" "}
                      <span className="font-mono text-foreground/80">
                        /blog/{slug || "your-slug"}
                      </span>
                      {mode === "create" && !slugEdited
                        ? " — generated automatically from the title."
                        : ""}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel htmlFor="description">
                        Short description
                      </FormLabel>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {description.length}/{LIMITS.descriptionMax}
                      </span>
                    </div>
                    <FormControl>
                      <Textarea
                        id="description"
                        rows={3}
                        placeholder="A one or two sentence summary shown on cards, search results and social previews."
                        maxLength={LIMITS.descriptionMax}
                        className="min-h-20 rounded-xl text-sm leading-6"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Shown in article cards and used as the SEO description.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel htmlFor="content">Article body</FormLabel>
                      <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                        {wordCount} {wordCount === 1 ? "word" : "words"} · ~
                        {readingTime} min read
                      </span>
                    </div>

                    <Tabs defaultValue="write" className="gap-3">
                      <TabsList variant="line" className="h-9">
                        <TabsTrigger value="write" className="px-3">
                          <FileText className="size-3.5" aria-hidden="true" />
                          Write
                        </TabsTrigger>
                        <TabsTrigger value="preview" className="px-3">
                          <Globe2 className="size-3.5" aria-hidden="true" />
                          Preview
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="write" className="mt-0">
                        <FormControl>
                          <Textarea
                            id="content"
                            placeholder={CONTENT_PLACEHOLDER}
                            spellCheck
                            className="min-h-[30rem] resize-y rounded-xl font-mono text-[0.85rem] leading-7"
                            {...field}
                          />
                        </FormControl>
                      </TabsContent>

                      <TabsContent value="preview" className="mt-0">
                        <div className="min-h-[30rem] max-h-[46rem] overflow-y-auto rounded-xl border border-border bg-card px-5 py-6 sm:px-8">
                          {content.trim() ? (
                            <Markdown content={content} />
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Nothing to preview yet — start writing in the
                              Write tab and your formatted article will appear
                              here.
                            </p>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>

                    <FormDescription>
                      Supports Markdown (headings, lists, tables, code blocks
                      and quotes). Raw HTML is not rendered.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          {/* Publish box */}
          <Card className="rounded-2xl border border-border/70 ring-0">
            <CardHeader className="px-5">
              <CardTitle className="font-serif text-lg">Publishing</CardTitle>
              <CardDescription>
                Control who can see this post and whether it is featured.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 px-5">
              <FormField
                control={control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="status">Status</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(value as BlogStatus)
                      }
                    >
                      <FormControl>
                        <SelectTrigger
                          id="status"
                          ref={field.ref}
                          onBlur={field.onBlur}
                          className="h-10 w-full rounded-xl"
                        >
                          <SelectValue placeholder="Choose a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BLOG_STATUSES.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option === "published" ? "Published" : "Draft"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {isPublishing
                        ? "Visible to everyone on the public site."
                        : "Only visible here in the admin dashboard."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="featured"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
                    <div className="space-y-1">
                      <FormLabel htmlFor="featured">
                        Feature on homepage
                      </FormLabel>
                      <FormDescription>
                        Highlight this post in the editor&apos;s picks when it
                        is published.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        id="featured"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        aria-label="Feature this post on the homepage"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="space-y-2 border-t border-border/60 pt-4">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="h-10 w-full rounded-xl shadow-sm shadow-primary/20"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : isPublishing ? (
                    <Send className="size-4" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  {isSubmitting
                    ? "Saving…"
                    : isPublishing
                      ? mode === "create"
                        ? "Publish post"
                        : "Save & publish"
                      : "Save draft"}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-10 w-full rounded-xl"
                >
                  <Link href="/admin/posts">Cancel</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cover image */}
          <Card className="rounded-2xl border border-border/70 ring-0">
            <CardHeader className="px-5">
              <CardTitle className="font-serif text-lg">Cover image</CardTitle>
              <CardDescription>
                Paste an HTTPS image URL. Leave empty to use a colored
                category placeholder.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-5">
              <FormField
                control={control}
                name="featuredImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="featuredImage">Image URL</FormLabel>
                    <FormControl>
                      <Input
                        id="featuredImage"
                        type="url"
                        inputMode="url"
                        placeholder="https://images.unsplash.com/photo-…"
                        autoComplete="off"
                        spellCheck={false}
                        className="h-10 rounded-xl text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border/70 bg-muted">
                {coverPreviewUrl ? (
                  <Image
                    src={coverPreviewUrl}
                    alt="Cover image preview"
                    fill
                    unoptimized
                    sizes="(max-width: 1280px) 100vw, 336px"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className={cn(
                      "flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted-foreground",
                      featuredImage.trim() &&
                        "bg-destructive/5 text-destructive",
                    )}
                  >
                    <ImageIcon className="size-6" aria-hidden="true" />
                    <p className="text-xs leading-5">
                      {featuredImage.trim()
                        ? "That doesn't look like a valid https:// image URL."
                        : "Preview appears here once you add an image URL."}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="rounded-2xl border border-border/70 ring-0">
            <CardHeader className="px-5">
              <CardTitle className="font-serif text-lg">Details</CardTitle>
              <CardDescription>
                Category, tags and byline for this article.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 px-5">
              <FormField
                control={control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="category">Category</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger
                          id="category"
                          ref={field.ref}
                          onBlur={field.onBlur}
                          className="h-10 w-full rounded-xl"
                        >
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BLOG_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="author">Author</FormLabel>
                    <FormControl>
                      <Input
                        id="author"
                        placeholder="Author name"
                        maxLength={LIMITS.authorMax}
                        autoComplete="off"
                        className="h-10 rounded-xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel htmlFor="tags">Tags</FormLabel>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {field.value.length}/{MAX_TAGS}
                      </span>
                    </div>
                    <FormControl>
                      <TagsInput
                        id="tags"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        aria-invalid={Boolean(form.formState.errors.tags)}
                      />
                    </FormControl>
                    <FormDescription>
                      Press Enter or comma to add a tag. Tags are searchable on
                      the public site.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>
      </div>
      </form>
    </Form>
  );
}
