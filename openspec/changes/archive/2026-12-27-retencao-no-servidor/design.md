## Context

Ver `proposal.md`. A regra existe em `src/domain/privacidade.ts` (`guardaVencida`) e no dublê de teste, mas nada equivalente roda no banco. `excluir_solicitacao` já define o que sai junto quando uma pessoa é apagada.

## Goals / Non-Goals

**Goals:** rotina no banco com a mesma regra do domínio, testável sem esperar o relógio.

**Non-Goals:** painel de acompanhamento ou aviso à organização antes de apagar.

## Decisions

1. **Função em `interno`, não em `public`.** O schema `interno` não é exposto pela API, então a rotina não vira RPC. O `execute` também é retirado de `public`. Os testes a chamam como dono do banco, pelo CLI.
2. **Adoção ligada, e não só em vigor.** O plano dizia "adoção em vigor", mas o domínio e o aviso de privacidade dizem que o pedido que virou adoção fica mesmo depois da devolução. Vale o que já foi informado às pessoas.
3. **`pg_cron` às 06:00 UTC (03:00 em Brasília).** Alternativa: Edge Function agendada, que exigiria chave de serviço e outro lugar para falhar.
4. **Prazo conferido por comportamento.** O teste usa `DIAS_GUARDA_ENCERRADAS` para criar uma solicitação um dia depois e outra um dia antes do prazo. Se um dos lados mudar sozinho, ele falha.
5. **Movimentações ficam.** O texto guarda só a marca de pessoa; sem a solicitação, a leitura mostra "pessoa removida".

## Risks / Trade-offs

- [A exclusão não tem volta] → regra restrita a encerradas, com testes do que precisa ficar.
- [Rotina parada sem ninguém notar] → `cron.job_run_details` guarda cada execução; a conferência entra no plano 7.

## Migration Plan

`npx supabase db push --remote`. A migração liga `pg_cron` e agenda a rotina. Para desligar: `select cron.unschedule('apagar-encerradas')`.
