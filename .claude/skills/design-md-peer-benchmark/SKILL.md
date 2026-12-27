---
name: design-md-peer-benchmark
description: Use when benchmarking a DESIGN.md against peer systems.
category: frontend
---

# Benchmark a DESIGN.md against its peers before editing it

Measure the peers first, then judge the document. Run `python3 -I scripts/measure-design-md.py ALVO.md PAR1.md PAR2.md ...` over every peer, and base findings on medians and coverage, not on one example.

- Model on the 2 or 3 detailed peers whose surface matches the product (pages with states, tables, responsive rules). Do not copy the largest peer, and do not copy the generic short template.
- Search keywords in the document's language. A pt-BR document misses English terms, so check the Portuguese ones too (estado, foco, desabilitado, carregando, vazio, voz, contraste). A gap based on English-only search is unreliable.
- Set a word target before drafting and hold to it. Tables and agent prompts add weight fast; trim before adding.
- Every value written into the document must exist in the app's code or tokens. Compute text contrast from the hex values (WCAG 4.5:1 for text, 3:1 for graphics) instead of estimating, and mark any color that fails for text as non-text.
- Describe what the product does. Do not add tones, dark mode, or colors the product lacks.
- Generating a DESIGN.md from code is a different job (see the impeccable `document` command). This skill only benchmarks an existing one.
- In the report, separate measured facts from interpretation (voice rules, "what to avoid") and say which parts are interpretation.

Probe: `scripts/measure-design-md.py`.
