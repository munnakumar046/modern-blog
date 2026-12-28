A code review is a conversation about a shared future, not a verdict on someone's past. The best reviewers I've worked with treat each pull request as an opportunity to leave the codebase — and the author — a little stronger.

Most review friction comes from mixing three different kinds of feedback: facts, preferences and questions. Distinguishing them explicitly moves things along quickly:

- **Blocking:** "This query runs once per row; on production data that's 10k queries per request."
- **Suggestion (non-blocking):** "Consider extracting this into a hook — fine as-is if you'd rather ship."
- **Nitpick:** "Tiny typo in the comment on line 42."

## Ask questions instead of making demands

"Should this check the user's role?" invites discussion. "This is wrong, add a role check" invites a fight — even when you're right. You often aren't: the author may have context you don't, like an upstream guard or a deadline they've agreed with product.

## Keep changes small

The best way to improve reviews is upstream: keep pull requests under a few hundred lines whenever you can. Small diffs get thorough reviews, fewer bugs slip through and the feedback loop stays fast.

## More to add

- Checklist for reviewers: correctness, tests, readability, security, performance.
- How to review when you're short on time.
- A template for PR descriptions.
