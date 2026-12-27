---
name: claude-skill-name-collision
description: Use when a skill name clashes with a Claude Code built-in.
category: claude-code-config
---

# Rename a colliding skill and fix every reference to it

- When an imported skill's `name:` equals a Claude Code built-in (`code-review`, `review`, `init`), rename it to a unique name in its frontmatter.
- Grep `.claude/skills/` and `AGENTS.md` for the old name and update each cross-reference. A reference left on the old name silently routes to the built-in.
- Re-run the same grep after the edit; the only hits left should be the built-in itself.
- Tell the user the final invocation name and which built-in it no longer collides with.
