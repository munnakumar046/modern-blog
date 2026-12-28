Every side project starts the same way: a good idea, a blank folder and a strong urge to try that new framework everyone's posting about. Three weekends later the project is 40% configured and 0% finished.

The fastest way to ship a side project is to choose boring technology.

## The excitement trap

We choose new tools because they're fun. That's not nothing — novelty is fuel. The problem is that novelty has a hidden bill: unknown failure modes, half-written documentation, missing ecosystem pieces and the mental overhead of learning while building.

On a team with dedicated hours, that bill is manageable. On a side project that gets six hours a week, it's the difference between launching and abandoning.

## Boring is a feature

Boring technology means you already know how it breaks. You know where the docs are. When you hit an error at 11 p.m., the answer is already in your head or one search away.

Boring stacks let you spend your limited energy on the thing that makes your project interesting — the idea, the content, the user experience.

> Choose boring technology for everything except the one thing that makes your project different. Spend your innovation budget there.

That's the "innovation token" idea from Dan McKinley's classic essay, and it holds up because side projects have even fewer tokens than companies do.

## A default stack that ships

When starting a new side project, I reach for something close to this:

- **Framework:** Next.js or another mature full-stack framework with file-based routing.
- **Language:** TypeScript, strict mode on from day one.
- **Styling:** Tailwind CSS with a small component library — no bespoke design system.
- **Database:** Postgres or MongoDB, whichever you already know best, hosted rather than self-managed.
- **Auth:** A managed provider or a straightforward session-cookie implementation.
- **Hosting:** Vercel, Fly.io or similar. One command to deploy.
- **Payments & email:** Hosted services. Don't build either yourself for v1.

None of these choices are exciting. That's the point. You could swap almost any of them for a neighbor and still ship — which means you shouldn't spend a week deliberating.

## When to break the rule

Boring is a default, not a religion. Choose something new when:

- **It solves a core problem.** WebSockets, AI streaming, a local-first database — if the technology *is* the product, use the best tool for it.
- **You're deliberately learning.** If the goal of the project is to learn Rust, then Rust isn't a risk — it's the point. Just be honest that "launch" may come later.
- **The boring choice can't scale.** If you've proven the idea works and the simple tool is genuinely in the way, upgrade deliberately.

## Shipping beats choosing

The best stack is the one that gets out of your way. Users don't care that your database has a fancy new query engine — they care that the page loads and the thing works.

So pick tools you can debug on a bad day, set a deadline for "something public", and spend your innovation tokens on the part that only you can build.
