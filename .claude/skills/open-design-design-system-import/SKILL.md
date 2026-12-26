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
- The import writes to `~/projects/open-design/.od/design-systems/<id>`, not into this repo. Say so when reporting.
- If the import is interrupted, check for a partial folder under `.od/design-systems` before re-running with `--name`.
