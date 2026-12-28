Accessibility isn't a phase at the end of a project — it's a set of habits that show up in every component. This checklist is the one I run through before launching any modern web app.

## Keyboard first

- Can every interactive element be reached and operated with a keyboard alone?
- Is the focus order logical, and does focus never get trapped?
- Do dialogs and menus return focus to the trigger when closed?
- Is there a visible focus ring on every interactive element?

## Semantics and screen readers

- Is the page structure built from real landmarks and headings?
- Do icon-only buttons have accessible names?
- Are form inputs paired with labels, and are errors announced?
- Do images carry meaningful alt text — and decorative ones `alt=""`?

## Color and motion

- Does text meet at least a 4.5:1 contrast ratio (3:1 for large text)?
- Is information ever conveyed by color alone?
- Are animations optional and respectful of `prefers-reduced-motion`?

## Still to cover

- Responsive zoom and reflow at 400% zoom.
- Accessible validation for async forms.
- Testing notes with a screen reader.
