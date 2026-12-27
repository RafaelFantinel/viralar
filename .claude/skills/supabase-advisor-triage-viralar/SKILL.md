---
name: supabase-advisor-triage-viralar
description: Use when Supabase advisors flag SECURITY DEFINER or RLS.
category: security
---

In viralar, SECURITY DEFINER functions and the no-policy table `historico_adocoes` are by design (AGENTS.md section 7): every write is a `security definer` function that starts with `exigir_org()`, and the public vitrine and interest form run as `anon`. Do not revoke grants or add policies to clear these warnings.

- Expected, leave alone: `anon` or `authenticated` execute on `vitrine`, `organizacoes_publicas`, `animal_publico`, `enviar_interesse`, `animais_da_rede`, and the other security definer read and write functions.
- Expected, leave alone: `historico_adocoes` with RLS on and no policies, read only by the indicator functions.
- Act on anything else: a new SECURITY DEFINER function without `exigir_org()` or an `org_id` filter, or a table exposed without RLS. Those break the isolation rules; add a contract test in `tests/integration/contrato/` and `rls.test.ts` first.
- Still open, needs the dashboard: leaked-password protection is off in Auth settings.
