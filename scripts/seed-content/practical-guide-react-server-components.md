Ask ten developers what makes Server Components confusing and you'll hear the same answer in different words: *Where exactly does the line go?* The syntax is easy. The design decisions are the real work.

This guide is about drawing that line well.

## The boundary is the architecture

In an App Router application, every file is a Server Component unless you add `"use client"` at the top. That single directive creates a boundary: everything imported below it is bundled for the browser and shipped to the user.

That means the boundary isn't just a technical detail — it decides what JavaScript you send, what data can stay on the server, and where interactivity lives.

## Default to the server

Start every new component on the server. Fetch data, read from the database, access secrets and render markup there. Only reach for `"use client"` when you genuinely need one of these:

- Local state or effects
- Browser APIs such as `window`, `localStorage` or `IntersectionObserver`
- Event handlers on DOM elements
- Third-party libraries that rely on client-only features

A good test: if a component would render the same HTML on the server and the client, it doesn't need to be a Client Component.

## Push client boundaries to the leaves

A common mistake is marking a whole page as a Client Component because one button needs `useState`. Instead, keep the page on the server and isolate the interactive piece.

~~~tsx filename="app/posts/page.tsx"
import { getPosts } from "@/lib/posts";
import { LikeButton } from "./like-button";

export default async function PostsPage() {
  const posts = await getPosts();

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <h2>{post.title}</h2>
          {/* Only this button ships JavaScript */}
          <LikeButton postId={post.id} initialLikes={post.likes} />
        </li>
      ))}
    </ul>
  );
}
~~~

`PostsPage` stays zero-JS. `LikeButton` is small, focused and hydrated on its own.

## Passing data across the boundary

Props passed from a Server Component to a Client Component must be serializable: strings, numbers, booleans, plain objects, arrays and certain built-ins. Functions and class instances can't cross — unless you pass a Server Action, which is a deliberate exception.

~~~tsx
// Server Component
export default async function Page() {
  const post = await getPost("hello");
  return <Editor initialTitle={post.title} save={updateTitle} />;
}
~~~

(`updateTitle` is a Server Action with `"use server"`.) This is how forms and optimistic UI work without writing a single API endpoint.

Dates are worth a special mention: `Date` objects do cross the boundary, but serializing to ISO strings in your query layer keeps cached data, props and JSON responses consistent.

## Patterns that hold up in production

- **Fetch data where it is rendered.** Avoid passing large payloads from a page down through several layers just to reach one card.
- **Colocate data fetching with Suspense.** Each async section with its own boundary streams independently and doesn't block the rest of the page.
- **Keep client state local.** URL search params are often a better source of truth for filters than client context.
- **Guard authorization on the server.** Hiding a button is not security. Re-check the session in every action and route.

## Common pitfalls

**Importing server-only code into a Client Component.** Use `import "server-only"` in modules that touch secrets or the database so mistakes fail loudly at build time.

**Leaking sensitive data as props.** Everything you pass to a Client Component is visible in the page payload — filtering in the browser doesn't hide it.

**Hydration mismatches.** `Date.now()`, `Math.random()` and locale formatting can render differently on the server and browser. Format dates with a fixed timezone, or move that rendering into an effect.

Draw the boundary as low as you can, keep it as small as possible, and pass only what the client truly needs. Your users get less JavaScript; your team gets a simpler mental model.
