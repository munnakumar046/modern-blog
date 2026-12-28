/**
 * Seed script — inserts (or updates) a realistic set of blog posts.
 *
 *   npm run seed
 *
 * Reads MONGODB_URI from .env.local (via `node --env-file=.env.local`).
 * Idempotent: posts are matched by their unique slug, so running it again
 * updates the seeded posts instead of creating duplicates. Posts created
 * through the admin dashboard are never touched.
 */

import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const CONTENT_DIR = path.join(import.meta.dirname, "seed-content");

const CATEGORIES = [
  "Technology",
  "Engineering",
  "Design",
  "Productivity",
  "Career",
  "Business",
];

function unsplash(photoId) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=80`;
}

/**
 * Seed metadata. `content` is loaded from scripts/seed-content/<slug>.md.
 * Published dates are spread over November–December 2026 so pagination,
 * "latest" ordering and related posts all have something real to work with.
 */
const POSTS = [
  {
    slug: "designing-calm-interfaces",
    title: "Designing Calm Interfaces in a Noisy World",
    description:
      "Attention is the rarest resource on the web. A practical framework for designing interfaces that feel calm, focused and respectful of the people using them.",
    category: "Design",
    tags: ["design", "ux", "interface", "minimalism"],
    author: "Maya Chen",
    status: "published",
    featured: true,
    photo: "photo-1561070791-2526d30994b5",
    publishedAt: "2026-12-26T09:00:00.000Z",
    updatedAt: "2026-12-27T10:30:00.000Z",
  },
  {
    slug: "cache-components-nextjs-16-field-guide",
    title: "Cache Components in Next.js 16: A Field Guide",
    description:
      "Cache Components change how Next.js apps are prerendered. Learn how use cache, cacheLife, cacheTag and updateTag fit together — with patterns you can copy today.",
    category: "Technology",
    tags: ["nextjs", "react", "caching", "performance"],
    author: "James Whitfield",
    status: "published",
    featured: true,
    photo: "photo-1555066931-4365d14bab8c",
    publishedAt: "2026-12-22T08:30:00.000Z",
    updatedAt: "2026-12-23T14:10:00.000Z",
  },
  {
    slug: "deep-work-is-a-design-problem",
    title: "Deep Work Is a Design Problem, Not a Discipline Problem",
    description:
      "Stop treating focus as a test of willpower. How environment, defaults and friction shape your attention — and how to redesign your day around deep work.",
    category: "Productivity",
    tags: ["productivity", "focus", "deep-work", "habits"],
    author: "Sofia Ramirez",
    status: "published",
    featured: true,
    photo: "photo-1484480974693-6ca0a78fb36b",
    publishedAt: "2026-12-18T07:45:00.000Z",
    updatedAt: "2026-12-19T09:20:00.000Z",
  },
  {
    slug: "practical-guide-react-server-components",
    title: "The Practical Guide to React Server Components",
    description:
      "Server Components aren't just a performance feature — they're a new way to draw the boundary between server and client. A practical guide to getting that boundary right.",
    category: "Engineering",
    tags: ["react", "server-components", "architecture", "nextjs"],
    author: "Daniel Okafor",
    status: "published",
    featured: false,
    photo: "photo-1461749280684-dccba630e2f6",
    publishedAt: "2026-12-14T10:00:00.000Z",
    updatedAt: "2026-12-15T11:45:00.000Z",
  },
  {
    slug: "mongodb-schema-design-patterns",
    title: "MongoDB Schema Design Patterns That Scale",
    description:
      "Embed or reference? Bucket or subset? Practical MongoDB schema patterns for content-heavy applications, with the trade-offs spelled out clearly.",
    category: "Engineering",
    tags: ["mongodb", "database", "backend", "scaling"],
    author: "Daniel Okafor",
    status: "published",
    featured: false,
    photo: "photo-1558494949-ef010cbdcc31",
    publishedAt: "2026-12-10T09:15:00.000Z",
    updatedAt: "2026-12-11T08:05:00.000Z",
  },
  {
    slug: "first-90-days-as-a-senior-engineer",
    title: "The First 90 Days as a Senior Engineer",
    description:
      "Moving into a senior role is less about writing more code and more about creating clarity for others. A 90-day plan for earning trust and having real impact.",
    category: "Career",
    tags: ["career", "leadership", "engineering", "growth"],
    author: "Sofia Ramirez",
    status: "published",
    featured: false,
    photo: "photo-1522071820081-009f0129c71c",
    publishedAt: "2026-12-05T08:00:00.000Z",
    updatedAt: "2026-12-06T13:30:00.000Z",
  },
  {
    slug: "boring-tech-stack-for-side-projects",
    title: "Why Your Side Project Needs a Boring Tech Stack",
    description:
      "The fastest way to finish a side project is to choose tools you already understand. A case for boring technology — and when it pays to break the rule.",
    category: "Engineering",
    tags: ["side-projects", "architecture", "shipping", "tools"],
    author: "James Whitfield",
    status: "published",
    featured: false,
    photo: "photo-1498050108023-c5249f4df085",
    publishedAt: "2026-11-30T09:40:00.000Z",
    updatedAt: "2026-12-01T10:15:00.000Z",
  },
  {
    slug: "design-review-people-enjoy",
    title: "How to Run a Design Review People Actually Enjoy",
    description:
      "Design reviews go wrong when they become taste contests. A lightweight structure that keeps feedback specific, kind and genuinely useful.",
    category: "Design",
    tags: ["design", "collaboration", "feedback", "process"],
    author: "Maya Chen",
    status: "published",
    featured: false,
    photo: "photo-1552664730-d307ca884978",
    publishedAt: "2026-11-25T08:20:00.000Z",
    updatedAt: "2026-11-26T09:00:00.000Z",
  },
  {
    slug: "pricing-freelance-work",
    title: "Pricing Your Freelance Work Without the Guesswork",
    description:
      "Hourly billing punishes you for getting better. A clear-eyed look at value-based pricing, packaging and how to quote projects with confidence.",
    category: "Business",
    tags: ["freelancing", "pricing", "business", "consulting"],
    author: "Priya Nair",
    status: "published",
    featured: false,
    photo: "photo-1454165804606-c3d57bc86b40",
    publishedAt: "2026-11-20T07:30:00.000Z",
    updatedAt: "2026-11-21T12:00:00.000Z",
  },
  {
    slug: "beginners-mindset-typescript-generics",
    title: "A Beginner's Mindset for TypeScript Generics",
    description:
      "Generics can feel like guesswork. Six small examples that build real intuition for type parameters, constraints and inference — no type gymnastics required.",
    category: "Technology",
    tags: ["typescript", "programming", "fundamentals"],
    author: "James Whitfield",
    status: "published",
    featured: false,
    photo: "photo-1515879218367-8466d910aaa4",
    publishedAt: "2026-11-15T09:10:00.000Z",
    updatedAt: "2026-11-16T08:40:00.000Z",
  },
  {
    slug: "second-brain-you-will-use",
    title: "Building a Second Brain You'll Actually Use",
    description:
      "Most personal knowledge systems collapse under their own maintenance. A simpler approach that turns reading and notes into finished work.",
    category: "Productivity",
    tags: ["note-taking", "productivity", "knowledge-management"],
    author: "Priya Nair",
    status: "published",
    featured: false,
    photo: "photo-1456513080510-7bf3a84b82f8",
    publishedAt: "2026-11-09T08:00:00.000Z",
    updatedAt: "2026-11-10T10:00:00.000Z",
  },
  {
    slug: "from-junior-to-lead-technical-leadership",
    title: "From Junior to Lead: Lessons in Technical Leadership",
    description:
      "Technical leadership is a different job from being the strongest coder on the team. Five shifts that make the transition easier — and a few traps to avoid.",
    category: "Career",
    tags: ["leadership", "career", "engineering", "mentoring"],
    author: "Priya Nair",
    status: "published",
    featured: false,
    photo: "photo-1521737604893-d14cc237f11d",
    publishedAt: "2026-11-04T09:00:00.000Z",
    updatedAt: "2026-11-05T09:30:00.000Z",
  },
  // Drafts — only visible in the admin dashboard until published.
  {
    slug: "art-of-code-review",
    title: "The Art of the Code Review",
    description:
      "A good code review is a conversation about a shared future, not a verdict on the past. Notes on reviewing with clarity, kindness and speed.",
    category: "Engineering",
    tags: ["code-review", "teamwork", "engineering"],
    author: "Daniel Okafor",
    status: "draft",
    featured: false,
    photo: "photo-1517694712202-14dd9538aa97",
    publishedAt: null,
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-27T16:20:00.000Z",
  },
  {
    slug: "accessibility-checklist-modern-web-apps",
    title: "An Accessibility Checklist for Modern Web Apps",
    description:
      "A practical pre-launch checklist covering keyboard access, screen readers, contrast, motion and forms — everything you need for a more inclusive release.",
    category: "Design",
    tags: ["accessibility", "design", "frontend", "ux"],
    author: "Maya Chen",
    status: "draft",
    featured: false,
    photo: "photo-1517245386807-bb43f82c33c4",
    publishedAt: null,
    createdAt: "2026-12-21T11:30:00.000Z",
    updatedAt: "2026-12-28T08:05:00.000Z",
  },
];

/** Mirrors src/models/Blog.ts (kept in sync manually for the standalone script). */
const BlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    featuredImage: { type: String, default: null, trim: true },
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    tags: { type: [String], default: [] },
    author: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ["draft", "published"], default: "draft", index: true },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false, collection: "blogs" },
);

BlogSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });
BlogSchema.index({ status: 1, featured: 1, publishedAt: -1 });

const Blog = mongoose.models.Blog ?? mongoose.model("Blog", BlogSchema);

async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "MONGODB_URI is not set. Run with: npm run seed (it loads .env.local).",
    );
    process.exit(1);
  }

  console.log("Connecting to MongoDB…");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  console.log("Connected.");

  await Blog.init();

  let created = 0;
  let updated = 0;

  for (const post of POSTS) {
    const contentPath = path.join(CONTENT_DIR, `${post.slug}.md`);

    if (!fs.existsSync(contentPath)) {
      throw new Error(`Missing content file for "${post.slug}": ${contentPath}`);
    }

    const content = fs.readFileSync(contentPath, "utf8").trim();
    const publishedAt = post.publishedAt ? new Date(post.publishedAt) : null;
    const updatedAt = new Date(post.updatedAt);
    const createdAt = post.createdAt
      ? new Date(post.createdAt)
      : new Date(publishedAt ?? updatedAt);

    const doc = {
      title: post.title,
      slug: post.slug,
      description: post.description,
      content,
      featuredImage: post.photo ? unsplash(post.photo) : null,
      category: post.category,
      tags: post.tags,
      author: post.author,
      status: post.status,
      featured: post.featured,
      publishedAt,
      createdAt,
      updatedAt,
    };

    const existing = await Blog.findOne({ slug: post.slug }).select("_id").lean();

    await Blog.findOneAndUpdate(
      { slug: post.slug },
      { $set: doc },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
    );

    if (existing) {
      updated += 1;
      console.log(`  ↻ updated  ${post.slug} (${post.status})`);
    } else {
      created += 1;
      console.log(`  + created  ${post.slug} (${post.status})`);
    }
  }

  const [total, published, drafts, featured] = await Promise.all([
    Blog.countDocuments({}),
    Blog.countDocuments({ status: "published" }),
    Blog.countDocuments({ status: "draft" }),
    Blog.countDocuments({ status: "published", featured: true }),
  ]);

  console.log("");
  console.log(
    `Seed complete: ${created} created, ${updated} updated.`,
  );
  console.log(
    `Database now has ${total} posts — ${published} published, ${drafts} drafts, ${featured} featured.`,
  );
}

main()
  .catch((error) => {
    console.error("");
    console.error("Seed failed:", error instanceof Error ? error.message : error);
    console.error(
      "Make sure MongoDB is running and MONGODB_URI in .env.local points to it.",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
