## 1. Banco

- [x] 1.1 Migração com `interno.apagar_encerradas()`, sem `execute` para `anon` e `authenticated`. Verificar: `retencao.test.ts` com solicitação antiga, recente e antiga com adoção; só a primeira some, nas duas organizações.
- [x] 1.2 Agendamento diário com `pg_cron`. Verificar: teste lê `cron.job` no banco local.
- [x] 1.3 Depois da limpeza, movimentações mostram "pessoa removida" e o aviso some. Verificar: o mesmo arquivo de teste.

## 2. Documentos

- [x] 2.1 Marcar o item em `.lgpd/gaps.md`, e atualizar `AGENTS.md` e `docs/planos/README.md`. Verificar: leitura.
- [x] 2.2 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` verdes.
