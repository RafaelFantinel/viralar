# Plano 4: retenção de 180 dias no servidor

**Objetivo:** solicitações encerradas há mais de `DIAS_GUARDA_ENCERRADAS` (180) somem por uma rotina no banco, sem depender de alguém abrir o app.
**Depende de:** plano 1.
**Pendência que fecha:** `.lgpd/gaps.md`, "Apagar encerradas por rotina no servidor".

## Por quê

No mock, a limpeza roda ao abrir o app (`src/infrastructure/mock/atualizacao.ts`). No modo real ninguém apaga nada, e dados de interessados ficam guardados além do prazo informado em `/privacidade`.

## Tarefas

1. **Função `apagar_encerradas()`**, `security definer`, sem acesso por `anon` nem `authenticated`. Mesma regra de `src/domain/privacidade.ts`: encerrada há mais de 180 dias e não ligada a uma adoção em vigor.
   *Verificar:* teste no projeto `supabase` com três solicitações (antiga, recente, antiga com adoção); só a primeira some.
2. **Rastros da pessoa.** Movimentações e notificações guardam `pessoaId` com `MARCA_PESSOA`. Conferir que, depois de apagar, a leitura mostra um texto neutro e não quebra.
   *Verificar:* o mesmo teste lê movimentações e notificações depois da limpeza.
3. **Agendamento** com `pg_cron`, uma vez por dia, numa migração. Ligar a extensão nos projetos Cloud (plano 7).
   *Verificar:* `select * from cron.job` no banco local.
4. **Constante em dois lugares.** O 180 aparece no SQL e no domínio; um teste de contrato compara os dois, como já acontece com os 90 dias dos indicadores.

## Fora do escopo

Prazo para lares temporários, contas inativas ou organizações excluídas (entra no plano 6, junto da exclusão de conta).

## Pronto quando

Rotina agendada, testes verdes e o item marcado em `.lgpd/gaps.md`.
