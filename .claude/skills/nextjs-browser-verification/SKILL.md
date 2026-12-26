---
name: nextjs-browser-verification
description: Use when verifying Next.js pages in the browser.
category: testing
---

# Verifying Next.js pages in the browser

Before calling a page done in a browser check, confirm all of these:

- **Tab title after client navigation.** Next re-applies its own title after a page sets `document.title`, so a title hook must re-apply the page title while that page is mounted. Verify by going page A → page B → home → page A and reading `document.title` each time.
- **Focus.** Read `document.activeElement?.outerHTML.slice(0, 160)` after both an invalid and a valid submit. Do not guess from `getAttribute` on one attribute.
- **Hidden pages stay mounted.** With `<Activity>`, visited pages remain in the DOM hidden, so the same h1 appears twice. Select with `:visible` in Playwright. Same-label fields collide too: `getByLabel('Cidade')` also matched the vitrine search box, so use `{ exact: true }` and scope to `main:visible`.
- **Full-page captures lie after scrolling.** A fixed or sticky element can appear over content in a full-page shot. Check its computed styles before reporting a bug.
- **Playwright version.** Use the Playwright version that matches the Chromium already in the cache; a mismatch fails at launch.
- **Console noise.** 404 errors from prefetching routes that are not built yet are not page bugs. Filter them out and say so in the report.
- **Demo data.** Seed animals have one photo each. To test a gallery, add a photo only in the browser's local data; never change the seeds.
- **Triage a failed scripted check before blaming the app.** Confirm the scenario's precondition first. A control that is absent by design (for example, a full foster home with no "take the animal" button) means the script is wrong, not the page. Fix the script and say so in the report.

Write the Playwright script into the session scratchpad and run it against the local dev server. Save screenshots there and open them with Read to inspect the layout.

Start your own servers on dedicated ports (for example 3200 for dev, 3300 for a production build of a clean copy). Never stop or reuse a server you did not start, such as the user's `next dev` on 3000. When you finish, stop your own background tasks with TaskStop and say which ones you stopped.
