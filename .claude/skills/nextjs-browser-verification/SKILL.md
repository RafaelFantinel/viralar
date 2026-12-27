---
name: nextjs-browser-verification
description: Use when verifying Next.js pages in the browser.
category: testing
---

# Verifying Next.js pages in the browser

Before calling a page done in a browser check, confirm all of these:

- **Tab title after client navigation.** Next re-applies its own title after a page sets `document.title`, so a title hook must re-apply the page title while that page is mounted. Verify by going page A → page B → home → page A and reading `document.title` each time.
- **Focus.** Read `document.activeElement?.outerHTML.slice(0, 160)` after both an invalid and a valid submit. Do not guess from `getAttribute` on one attribute.
- **Hidden pages stay mounted.** With `<Activity>`, visited pages remain in the DOM hidden, so the same h1 appears twice. Select with `:visible` in Playwright. Same-label fields collide too: `getByLabel('Cidade')` also matched the vitrine search box, so use `{ exact: true }` and scope to `main:visible`. Substring matching also hits unrelated text: `getByLabel('Cidade')` matched the checkbox whose label contains "...Privacidade..." too, so it is the same fix (`exact: true`).
- **Full-page captures lie after scrolling.** A fixed or sticky element can appear over content in a full-page shot. Check its computed styles before reporting a bug.
- **Playwright version.** Use the Playwright version that matches the Chromium already in the cache; a mismatch fails at launch. If launch reports a missing executable for a revision, do not reinstall. List `~/.cache/ms-playwright`, take the `chrome-headless-shell` binary of a cached revision, and pass it as `chromium.launch({ executablePath })`. Find a matching `playwright-core` with `find ~/.npm/_npx -path '*playwright-core/package.json'` and `require()` it by path.
- **Console noise.** 404 errors from prefetching routes that are not built yet are not page bugs. Filter them out and say so in the report.
- **Demo data.** Seed animals have one photo each. To test a gallery, add a photo only in the browser's local data; never change the seeds.
- **Triage a failed scripted check before blaming the app.** Confirm the scenario's precondition first. A control that is absent by design (for example, a full foster home with no "take the animal" button) means the script is wrong, not the page. Fix the script and say so in the report.

Write the Playwright script into the session scratchpad and run it against the local dev server. Save screenshots there and open them with Read to inspect the layout.

Start your own servers on dedicated ports (for example 3200 for dev, 3300 for a production build of a clean copy). Never stop or reuse a server you did not start, such as the user's `next dev` on 3000. Stop only your own PID, found by port (`ss -ltnp | grep ':3200 '`). Never `pkill -f next-server` or any name pattern: it matches the user's servers, and the auto-mode classifier blocks it. Before any `npm run build` in the project, list listeners and resolve each cwd (`readlink /proc/<pid>/cwd`). A foreign `next-server` running from the project directory means build in a scratch copy, and report the foreign server instead of killing it. When you finish, stop your own background tasks with TaskStop and say which ones you stopped.

**Build without touching a running server.** Never run `npm run build` in the project while a `next start` you did not start is serving from its `.next`; the new build would break it. Build in a scratch copy of `src`, `public`, configs and `package*.json`, and symlink `node_modules` to the project's instead of copying it. A `cp -a` of ~900 MB node_modules on WSL crawled (about 26 MB in several minutes) and was killed. If the symlinked build fails on Turbopack root detection, set `outputFileTracingRoot` and `turbopack.root` in the copy's `next.config.ts` only. Lint, test and `tsc` can run in parallel in the project while the copy builds.
