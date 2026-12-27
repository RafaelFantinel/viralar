---
name: lgpd-gap-register-upkeep
description: Use when an LGPD or privacy gap is fixed or asked about.
category: security
---

# Keep `.lgpd/gaps.md` as the gap register

Every privacy gap that is fixed, found, or decided is written to `.lgpd/gaps.md` in the same turn. Chat summaries and `tasks.md` entries are not the register.

- A fixed gap moves to "Corrigidos em <data>" as a row: Gap, Correção, Onde. Confirm each path in "Onde" exists before writing it.
- A temporary code decision (retention period, refused deletion, legal basis) goes in "Decisões provisórias no código" with the file path and "Confirmar com".
- An item that needs a person (jurídico, the organização, a contract, a deploy) stays an unchecked box under "Antes de receber dados reais" or "Contratos".
- Tick a box only after the code path is verified by a test or a browser check.
- When the user asks what is fixed or pending, answer from this file, not from memory.
- `tasks.md` gets at most a one-line pointer to the register.
