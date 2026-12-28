# Modern Blog

A complete, production-ready blog platform built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **MongoDB/Mongoose** and **Server Actions**.

It includes a polished public magazine-style site and a secure admin studio for drafting, previewing, publishing and managing articles.

---

## Features

### Public site

- Editorial homepage with hero, search, category pills, featured stories, latest articles, pagination and footer.
- Full-text search across title, description, content, author and tags, combined with category filters and pagination — all URL-driven so results are shareable and survive refresh/back navigation.
- Article page at `/blog/[slug]` with cover image, author, dates, category, tags, Markdown rendering (GFM tables, task lists, code blocks, blockquotes), related posts and share links.
- Dynamic SEO metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD `BlogPosting`, `sitemap.xml` and `robots.txt`.
- Light / dark / system theme, responsive navigation with a mobile sheet, skip-to-content link, keyboard-friendly focus states, loading skeletons, empty states and friendly error pages.

### Admin studio

- Protected `/admin` area: dashboard stats (total, published, drafts, featured), recent posts and quick actions.
- Posts table with search, status/category filters, pagination, inline publish/unpublish switch, row actions menu and a responsive mobile card layout.
- Post editor with **React Hook Form + Zod** validation, live Markdown preview, slug auto-generation, tag input, category/status selects, featured toggle, HTTPS cover image preview and draft/publish controls.
- Full CRUD (create, read, update, delete) with duplicate-slug handling and an accessible confirmation dialog before deletion.
- Toast notifications, skeleton loaders and an error boundary for every admin route.
- Responsive admin shell: fixed sidebar on desktop, slide-over navigation on mobile.

### Security

- Admin credentials come from environment variables — no users or passwords are stored in MongoDB.
- Passwords are verified against a bcrypt hash (`bcryptjs`, 12 rounds) with constant-time comparisons.
- Session is a signed HS256 JWT (`jose`, 7-day expiry) stored in an `httpOnly`, `SameSite=Lax` cookie; the `Secure` flag is enabled automatically when `NEXT_PUBLIC_SITE_URL` starts with `https://`.
- `src/proxy.ts` redirects unauthenticated visitors away from `/admin/*` as a UX convenience, while **every Server Action independently re-verifies the admin session on the server** before touching the database.
- Login attempts are rate-limited (5 failures per 15 minutes per client IP + email combination).
- HTTP hardening headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `poweredByHeader: false`, no exposed database credentials and no `NEXT_PUBLIC_` secrets.

### Performance & caching

- React Server Components by default; Client Components only where interactivity is required.
- Next.js 16 **Cache Components** (`cacheComponents: true`) with Partial Prerendering.
- Public data access in `src/lib/blogs.ts` uses `"use cache"`, `cacheLife("minutes")` and `cacheTag("blogs")`, returning serializable DTOs.
- All mutations call `updateTag("blogs")` plus `revalidatePath` for `/` and `/(public)/blog/[slug]`, so publishing, editing, unpublishing and deleting are reflected on the public site immediately. The sitemap shares the same cache tag.
- Admin queries are intentionally uncached and start with `await io()` so they are never baked into prerendered shells.
- `next/image` with an HTTPS-only remote pattern, `next/font` for Inter and Playfair Display, and route-level `loading.tsx` / Suspense boundaries.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, Cache Components, React Compiler) |
| Language | TypeScript 5 |
| UI | Tailwind CSS v4, shadcn/ui, Radix UI, Lucide icons, Sonner toasts, next-themes |
| Forms & validation | React Hook Form, Zod 4 |
| Database | MongoDB with Mongoose 9 |
| Auth | `jose` JWT sessions, `bcryptjs` |
| Markdown | `react-markdown`, `remark-gfm`, `@tailwindcss/typography` |
| Tooling | ESLint, npm |

---

## Requirements

- Node.js 20.11+ (developed on Node 24)
- npm 10+ (or pnpm/yarn/bun if you prefer)
- A MongoDB server — local MongoDB (`mongodb://127.0.0.1:27017/...`) or MongoDB Atlas

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
#    Windows PowerShell:
Copy-Item .env.example .env.local
#    macOS / Linux:
# cp .env.example .env.local

# 3. Fill in .env.local (see Environment variables below)
#    Generate an admin password hash:
npm run hash-password -- "YourStrongPassword"
#    Paste the printed ADMIN_PASSWORD_HASH=... line into .env.local
#    Generate a session secret (32+ characters), e.g.:
#    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 4. Seed the database with 14 realistic sample posts (optional but recommended)
npm run seed

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/admin](http://localhost:3000/admin) for the admin studio.

> **This workspace's local `.env.local`** is already configured for local development and is git-ignored. Its development admin credentials are:
>
> - Email: `admin@modernblog.dev`
> - Password: `ModernBlog@2026`
>
> These are **local development credentials only** — replace them (and the session secret) before deploying anywhere.

---

## Environment variables

Defined in `.env.example`:

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/modern-blog` or an Atlas URI. |
| `ADMIN_EMAIL` | Yes | Email address used to sign in at `/login`. |
| `ADMIN_PASSWORD_HASH` | Yes | bcrypt hash of the admin password. Generate it with `npm run hash-password -- "YourStrongPassword"`. |
| `ADMIN_NAME` | No | Display name in the dashboard and default author for new posts. Defaults to `Admin`. |
| `SESSION_SECRET` | Yes | Secret used to sign session JWTs. Must be at least 32 characters. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site origin used for metadata, canonical URLs, sitemap and robots. Use `https://…` in production (also enables secure cookies). |

### Important: `$` in `.env.local`

Next.js expands `$variable` references inside `.env` files, and bcrypt hashes contain `$` characters. `npm run hash-password` therefore prints an `ADMIN_PASSWORD_HASH=...` line with every `$` escaped by a backslash. Paste that **escaped** line into `.env.local`.

Hosting dashboards (Vercel, Railway, Fly.io, etc.) store environment values literally, so set `ADMIN_PASSWORD_HASH` there to the raw hash printed at the bottom of the script output (no backslashes).

`npm run seed` reads `.env.local` via Node's `--env-file` flag. If you keep secrets in another environment file, adjust the `seed` script in `package.json` or export the variables in your shell.

---

## Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack). |
| `npm run build` | Create an optimized production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript with `--noEmit`. |
| `npm run seed` | Upsert the 14 sample posts from `scripts/seed-content/*.md`. Idempotent — matched by slug, never touches posts created in the dashboard. |
| `npm run hash-password -- "Password"` | Print a ready-to-paste bcrypt hash line plus the raw hash for hosting dashboards. |

---

## Project structure

```text
modern-blog/
├─ scripts/
│  ├─ hash-password.mjs          # bcrypt hash generator
│  ├─ seed.mjs                   # idempotent database seed
│  └─ seed-content/*.md          # Markdown bodies for the 14 sample posts
├─ src/
│  ├─ actions/
│  │  ├─ auth.actions.ts         # login / logout Server Actions
│  │  └─ blog.actions.ts         # create / update / delete / setStatus actions
│  ├─ app/
│  │  ├─ (public)/
│  │  │  ├─ layout.tsx           # public chrome (navbar in Suspense + footer)
│  │  │  ├─ page.tsx             # homepage: hero, filters, featured, latest, pagination
│  │  │  ├─ not-found.tsx        # public 404 page
│  │  │  └─ blog/[slug]/
│  │  │     ├─ page.tsx          # article page, metadata, JSON-LD, related posts
│  │  │     └─ loading.tsx       # article skeleton
│  │  ├─ admin/
│  │  │  ├─ layout.tsx           # session guard + admin shell
│  │  │  ├─ loading.tsx          # admin skeleton
│  │  │  ├─ error.tsx            # admin error boundary
│  │  │  ├─ page.tsx             # dashboard stats + recent posts
│  │  │  └─ posts/
│  │  │     ├─ page.tsx          # posts table, filters, pagination
│  │  │     ├─ new/page.tsx      # create post
│  │  │     └─ [id]/edit/page.tsx# edit post
│  │  ├─ login/page.tsx          # admin sign-in
│  │  ├─ layout.tsx              # fonts, metadata, ThemeProvider, Toaster
│  │  ├─ globals.css             # Tailwind v4 theme + article typography
│  │  ├─ error.tsx               # global error boundary
│  │  ├─ not-found.tsx           # root 404
│  │  ├─ robots.ts               # robots.txt
│  │  ├─ sitemap.ts              # cached sitemap.xml
│  │  └─ icon.svg                # favicon
│  ├─ components/
│  │  ├─ admin/                  # admin shell, stats, posts table, filters, editor, tags input
│  │  ├─ auth/                   # login form
│  │  ├─ blog/                   # hero, filters, cards, featured, latest, pagination, markdown, related
│  │  ├─ layout/                 # navbar, footer, logo, theme toggle/provider, 404 content
│  │  └─ ui/                     # shadcn/ui primitives
│  ├─ lib/
│  │  ├─ auth/                   # JWT token, session cookie, admin credentials, rate limiter
│  │  ├─ validations/            # Zod schemas for auth and blog forms
│  │  ├─ admin-blogs.ts          # uncached admin queries (io())
│  │  ├─ blogs.ts                # cached public queries ("use cache")
│  │  ├─ blog-form.ts            # editor defaults and form values
│  │  ├─ blog-mapper.ts          # Mongoose lean → DTO mappers
│  │  ├─ blog-query.ts           # URL search-param parsing and URL builders
│  │  ├─ constants.ts            # site metadata, categories, limits, cache tags
│  │  ├─ format.ts               # dates, reading time, slugify, initials, URL checks
│  │  ├─ mongodb.ts              # cached Mongoose connection
│  │  └─ utils.ts                # cn()
│  ├─ models/Blog.ts             # Mongoose model with validation + indexes
│  ├─ types/                     # shared TypeScript types
│  └─ proxy.ts                   # route protection for /admin and /login
├─ .env.example
├─ next.config.ts
├─ components.json
└─ package.json
```

---

## Data model

`Blog` (`blogs` collection):

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | 5–120 chars, required |
| `slug` | string | unique, lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), 3–80 chars |
| `description` | string | 20–300 chars, used on cards and as meta description |
| `content` | string | Markdown, at least 100 chars |
| `featuredImage` | string | optional HTTPS URL |
| `category` | string | one of `Technology`, `Engineering`, `Design`, `Productivity`, `Career`, `Business` |
| `tags` | string[] | up to 6 normalized tags, max 24 chars each |
| `author` | string | 2–60 chars, defaults to the signed-in admin's name |
| `status` | `"draft" \| "published"` | drafts never appear on the public site |
| `featured` | boolean | shown in the homepage featured section when published |
| `publishedAt` | Date \| null | set when first published |
| `createdAt` / `updatedAt` | Date | managed by Mongoose timestamps |

Indexes: unique `slug`, plus `{ status, publishedAt }`, `{ status, featured, publishedAt }` and `{ status, category, publishedAt }` for list, featured and related-post queries (search uses case-insensitive regular expressions over indexed/limited result sets). Every incoming value is validated with Zod in the Server Action *and* again by Mongoose.

---

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Homepage with `?q=`, `?category=`, `?page=` |
| `/blog/[slug]` | Public (published only) | Article detail; drafts/unknown slugs render the not-found page with `noindex` |
| `/login` | Public | Admin sign-in (redirects to `/admin` if already signed in) |
| `/admin` | Admin | Dashboard |
| `/admin/posts` | Admin | Posts management with `?q=`, `?status=`, `?category=`, `?page=` |
| `/admin/posts/new` | Admin | Create post |
| `/admin/posts/[id]/edit` | Admin | Edit post |
| `/sitemap.xml`, `/robots.txt` | Public | SEO endpoints |

### Note on not-found responses with Cache Components

Unknown or draft slugs are rendered inside the streamed partial-prerender shell. On the very first request for a slug that was not prerendered, Next.js may send HTTP 200 with the not-found UI and a `noindex` robots meta tag before the negative result is cached; subsequent requests return HTTP 404 from cache. Prerendered slugs that are later unpublished/deleted return 404 directly. This is documented Next.js Cache Components streaming behavior.

---

## Caching & revalidation cheat sheet

- Public queries: `"use cache"` + `cacheLife("minutes")` + `cacheTag(CACHE_TAGS.blogs)`.
- Mutations (`createBlogAction`, `updateBlogAction`, `deleteBlogAction`, `setBlogStatusAction`): `updateTag("blogs")`, `revalidatePath("/")`, `revalidatePath("/(public)/blog/[slug]", "page")`.
- `sitemap.ts` shares the `"blogs"` tag, so it updates on the same mutations.
- Admin pages use uncached helpers prefixed with `await io()` so request-time data (`new Date()`, Mongo queries) never blocks prerendering.
- The public navbar reads `usePathname()` and is wrapped in `<Suspense>` inside `src/app/(public)/layout.tsx`; removing that boundary causes on-demand revalidation of `/blog/[slug]` to fail with a `CLIENT_HOOK_DYNAMIC` bailout.

---

## Deployment notes

1. Provision MongoDB (Atlas or self-hosted) and set `MONGODB_URI`.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (raw hash), `ADMIN_NAME`, `SESSION_SECRET` and `NEXT_PUBLIC_SITE_URL=https://your-domain.com` in your host's environment settings.
3. Build and start with `npm run build` then `npm start` (or deploy to Vercel, which detects Next.js automatically).
4. Run `npm run seed` only if you want sample content in that database.
5. For multi-instance deployments, replace the in-memory login rate limiter (`src/lib/auth/rate-limit.ts`) with a shared store (Redis, Upstash, WAF) — the current limiter protects a single process.
6. Featured images accept any HTTPS URL (`next.config.ts` → `images.remotePatterns`). Restrict `remotePatterns` to trusted image hosts if you want to prevent admins from embedding arbitrary remote images.
7. The default CSP is intentionally left to the hosting platform/middleware; add one suited to your analytics or embed needs before launch.

---

## Troubleshooting

- **Login always says "Invalid email or password."** — Check `ADMIN_PASSWORD_HASH` in `.env.local`: the `$` characters in the bcrypt hash must be escaped with backslashes (use the line printed by `npm run hash-password`). Restart `npm run dev` / `npm start` after editing env files.
- **`SESSION_SECRET must be set and at least 32 characters long`** — Set a long random value in `.env.local` or your hosting dashboard.
- **MongoDB connection errors** — Confirm MongoDB is running and `MONGODB_URI` is reachable from the machine. For Atlas, allowlist your IP.
- **Seed fails with missing `.env.local`** — Create `.env.local` (step 2 of Quick start); the seed script loads it with `node --env-file=.env.local`.
- **Images do not load** — Featured images must be valid `https://` URLs; verify the remote host is reachable and returns an image content type.
