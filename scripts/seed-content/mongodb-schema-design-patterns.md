Relational instincts die hard. When you come to MongoDB from SQL, the first question is usually "how do I normalize this?" The better question is "how will I read this?"

MongoDB schema design starts from access patterns, not entity diagrams. Here are the patterns that have earned their place in content-heavy applications — and the trade-offs behind each one.

## Model for queries, not for entities

Before designing collections, write down the queries your application actually runs. For a blog, that list might look like:

- Homepage: published posts, newest first, paginated
- Category page: published posts in one category
- Admin table: all posts, drafts included, sorted by last update
- Detail page: one post by slug
- Related posts: same category, excluding the current post

Now every field and index decision has a reason. If a query can be answered by a single indexed lookup on one document, you've probably modelled it well.

## Embed or reference?

This is the first real decision, and the answer depends on cardinality, size and update frequency.

| Relationship | Recommendation | Why |
| --- | --- | --- |
| Small, bounded list owned by parent (tags, variants) | Embed | One read returns everything; updates are atomic |
| Large or unbounded list (comments, orders) | Reference | Avoids the 16 MB document limit and write amplification |
| Shared reference data (authors, categories) | Reference or cache a copy | Updates are rare, reads are frequent |
| Subset of a huge array (latest 10 reviews) | Subset pattern | Keep hot data close; archive the rest |

Tags on a blog post are a textbook embed: a handful of strings, always read with the post, replaced wholesale on edit.

## The extended reference pattern

Copy the few fields you almost always need from a referenced document into the parent. For example, store `author: { id, name }` on a post instead of only `authorId`.

- **Pro:** list pages avoid a lookup or `$lookup`.
- **Con:** when a name changes, you must update the copies.

Use it when the copied data is small, rarely changes and always needed. For dashboards or fast-moving data, join on read instead.

## The subset pattern

Suppose each post can have thousands of comments, but the page only ever shows the ten most recent. Keep those ten embedded on the post and store the full history in a separate `comments` collection. Reads stay fast and documents stay small.

## The bucket pattern

For time-series-like data (events, measurements, messages), grouping documents into buckets of, say, 100 events reduces the number of documents and indexes significantly. Each bucket stores a count, a time range and an array of events. It adds complexity, so reserve it for data you've measured as hot.

## Indexing rules that matter

Indexes are where schema design meets performance.

1. **Follow the equality-sort-range rule.** Equality fields first, then the sort field, then range filters.
2. **Match your compound indexes to real queries.** For "published posts, newest first" use `{ status: 1, publishedAt: -1 }`.
3. **Don't over-index.** Every index slows writes and consumes memory. Delete unused ones.
4. **Use `.lean()` for read-only queries.** You skip hydrating Mongoose documents and ship plain objects to your components.
5. **Verify with `explain()`.** "It feels faster" isn't evidence; `WINNING_PLAN` with an `IXSCAN` is.

~~~js
// Typical listing query for a blog
const posts = await Blog.find({ status: "published" })
  .sort({ publishedAt: -1 })
  .skip((page - 1) * 6)
  .limit(6)
  .lean();
~~~

## Validate at the edges, enforce in the database

Mongoose schemas are not just documentation. Use `required`, `enum`, `minlength`, `maxlength` and a unique index on `slug` so bad data is rejected even if a script bypasses your application code. Then validate user input separately with Zod before it ever reaches the model — client-side for fast feedback, server-side because the client can't be trusted.

## A note on pagination

Skip-based pagination is fine for small page numbers, but it gets slower as `skip` grows. For deep pagination, switch to cursor-based pagination on `(publishedAt, _id)`:

~~~js
const posts = await Blog.find({
  status: "published",
  ...(cursor ? { publishedAt: { $lt: cursor } } : {}),
})
  .sort({ publishedAt: -1 })
  .limit(6)
  .lean();
~~~

Start simple, measure, then adopt the pattern that fixes the bottleneck you actually have.
