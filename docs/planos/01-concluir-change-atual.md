# Plano 1: concluir `autenticacao-e-banco-supabase`

**Objetivo:** fechar as 5 tarefas abertas e arquivar a change.
**Depende de:** nada. **Atenção:** outra sessão estava trabalhando nesta change em 2026-12-26; confira `tasks.md` antes de começar para não refazer.

## Tarefas

1. **9.1 Aviso de privacidade.** Em `/privacidade`: cookie de sessão, Supabase como operador, região São Paulo. Subir `VERSAO_PRIVACIDADE` em `src/domain/privacidade.ts`.
   *Verificar:* `tests/componentes/privacidade.test.tsx` e `tests/unit/privacidade.test.ts`.
2. **9.2 `.lgpd/gaps.md`.** Marcar autenticação, RLS e cadastro sem revelar e-mail como feitos; incluir as pendências novas (captcha no interesse, exclusão de conta, contrato do SMTP). Usar a skill `lgpd-gap-register-upkeep`.
   *Verificar:* ler o arquivo; cada item feito aponta para o arquivo que o resolve.
3. **9.3 `AGENTS.md` e `openspec/config.yaml`.** §1 fase atual, §3 `supabase start` e `npm run test:supabase`, §4 mapa com `src/infrastructure/supabase/` e `supabase/`, §7 autenticação e isolamento.
   *Verificar:* `openspec validate autenticacao-e-banco-supabase --strict`.
4. **10.1 Checagens.** `npm run lint`, `npm test`, `npm run test:supabase` (com `supabase start`) e `npm run build`.
5. **10.2 Teste de ponta a ponta** com o app no Supabase local, em três navegadores: duas organizações novas com e-mail confirmado (Mailpit do CLI), um animal em cada, interesse enviado por visitante; cada organização vê só o que é dela.
6. **Arquivar** com `openspec archive` depois da revisão.

## Pontos a conferir antes de arquivar

- `prototipo/` foi apagado de propósito (confirmado em 2026-12-26); as referências à pasta saíram do `AGENTS.md`, do `README.md`, do `eslint.config.mjs` e do `openspec/config.yaml`.
- `README.md` ainda descreve o protótipo. Reescrever com o caminho novo (`npm install`, `supabase start`, `.env.local` a partir do `.env.example`, `npm run dev`).

## Pronto quando

As 44 tarefas marcadas, as quatro checagens verdes e a change em `openspec/changes/archive/`.
