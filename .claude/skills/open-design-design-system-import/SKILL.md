---
name: open-design-design-system-import
description: Use when importing this design system into Open Design.
category: workflow
---

# Importing the project design system into Open Design

`open-design design-systems import-local <path>` scans the whole project root, not just DESIGN.md. Treat its output as a draft until you have checked it.

- After every import, read the generated `DESIGN.md`, `tokens.css`, and `source/token-contract.report.json`. Compare colors against `DESIGN.md` and `src/app/globals.css`.
- Known failure on this repo: the importer found no Tailwind signals, took product notes from the prototype README, and wrote the prototype README into the design body. Its A1 token coverage was 19%.
- Expect `status: draft` and a `needs-rebuild` grade. Do not report the system as active until a token-contract rebuild has been reviewed.
- A draft user system does not appear in the Open Design composer picker; only published user systems are listed. After the review passes, publish it through the local daemon API: find the daemon port with `ss -ltnp` (match its pid), then `PATCH http://127.0.0.1:PORT/api/design-systems/user:viralar` with `{"status":"published","artifactMode":"agent-managed"}`. Use `agent-managed`: the default mode rewrites the package and can overwrite hand-edited files. Confirm with `GET /api/design-systems`.
- Publishing only sets a local marker; nothing is uploaded. Say so when reporting, and say the picker needs a page reload.
- Before publishing, check for a pending revision that would replace DESIGN.md (such as a "Token Contract" review). Do not accept it: it restores the old text.
- The import writes to `~/projects/open-design/.od/design-systems/<id>`, not into this repo. Say so when reporting.
- If the import is interrupted, check for a partial folder under `.od/design-systems` before re-running with `--name`.
