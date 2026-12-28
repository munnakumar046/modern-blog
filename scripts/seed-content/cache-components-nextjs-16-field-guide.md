Next.js 16 turns caching into part of the component model. With Cache Components enabled, static shells, cached data and streamed dynamic content live side by side in the same page. The payoff is big — fast first paints, fresh data and simpler invalidation. The cost is that you have to be intentional about where each piece of data lives.

This field guide is the mental model I wish I'd had on day one, with patterns you can copy into a real project today.

## The mental model

Three kinds of work happen when a page renders:

- **Static shell** — UI that doesn't depend on the request (layouts, headings, marketing copy). It is prerendered and served instantly.
- **Cached data** — async functions marked with `"use cache"` that read from a database or API. They are prerendered or memoized, then reused until they expire or are invalidated.
- **Runtime data** — cookies, headers, `searchParams`, `params` and uncached reads. Anything that touches these must sit inside a `<Suspense>` boundary so the shell can still be sent immediately.

The rule of thumb: **await runtime data inside Suspense, keep data queries cached, and tag everything you might want to invalidate.**

~~~tsx filename="src/lib/posts.ts"
import { cacheLife, cacheTag } from "next/cache";

export async function getPublishedPosts(page = 1) {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");

  return db.post.findMany({
    where: { status: "published" },
    skip: (page - 1) * 10,
    take: 10,
  });
}
~~~

Arguments become part of the cache key automatically, so `getPublishedPosts(1)` and `getPublishedPosts(2)` are cached separately.

## Choosing a lifetime

`cacheLife` controls how long a cached entry is considered fresh, how long it may be served while revalidating, and when it expires. Named profiles keep this readable:

| Profile | Typical use |
| --- | --- |
| `seconds` | Feeds and counters that can be a minute stale |
| `minutes` | Blog posts, product listings, dashboards |
| `hours` | Category pages, author profiles |
| `days` or `weeks` | Rarely changing reference data |

If you need precise control, pass an object instead of a profile name. Avoid "seconds"-level lifetimes for entries you expect to be prerendered; very short lifetimes make caching less predictable.

## Invalidating after mutations

The killer feature is read-your-own-writes. After an admin publishes a post, call `updateTag` inside the Server Action:

~~~ts
"use server";

import { updateTag } from "next/cache";

export async function publishPost(id: string) {
  await db.post.update({ where: { id }, data: { status: "published" } });

  // Expire everything tagged "posts" and refresh the current UI.
  updateTag("posts");
}
~~~

`updateTag` only works in Server Actions. It marks the tagged cache entries as expired *and* tells the client router to refresh, so the next render sees the new data. If you're invalidating from a Route Handler instead, use `revalidateTag("posts", "max")` — the two-argument form is required in Next.js 16.

## Streaming runtime data

Search params and cookies are the most common source of accidental blocking. Instead of reading them at the top of a page, hand them to a child component inside Suspense:

~~~tsx filename="app/page.tsx"
import { Suspense } from "react";

export default function Page({ searchParams }) {
  return (
    <>
      <Hero />
      <Suspense fallback={<PostsSkeleton />}>
        <Posts searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Posts({ searchParams }) {
  const { page = "1" } = await searchParams;
  const posts = await getPublishedPosts(Number(page));
  return <PostGrid posts={posts} />;
}
~~~

`Hero` is prerendered. `Posts` streams in. Users get content immediately and navigation feels snappy.

## Pitfalls to avoid

- **Calling `cookies()` or `headers()` inside a `"use cache"` function.** That's not allowed; read runtime values outside and pass them as arguments.
- **Returning class instances or functions from cached functions.** Return plain, serializable data (ISO date strings, not `Date` objects, if you want predictable cache serialization).
- **Forgetting a tag.** Data without a tag can only be invalidated by time.
- **Caching per-user data globally.** Pass user-specific identifiers as arguments, or use `"use cache: private"` for cookie-dependent results.

Cache Components reward discipline. Once every piece of data is either cached, tagged, or streamed, you stop guessing about freshness — and your users get a page that is both fast and up to date.
