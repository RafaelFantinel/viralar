## Context

Notificações nascem em dois lugares: a função `enviar-interesse` e a RPC `oferecer_ajuda`. O plano gratuito do Resend tem limite de 100 e-mails por dia.

## Goals / Non-Goals

**Goals:** avisar rápido, sem travar quem gerou a notificação e sem dado pessoal fora do painel.

**Non-Goals:** fila genérica de mensagens, modelos editáveis, métricas de abertura.

## Decisions

1. **Agendamento em vez de gatilho.** `pg_cron` a cada 5 minutos chama a Edge Function por `pg_net`. Um gatilho por linha mandaria um e-mail por interesse e exigiria agrupar depois. Custo: até 5 minutos de espera.
2. **A situação fica na própria notificação** (`email_situacao`, `email_em`), não numa fila separada: some junto com ela e não precisa de limpeza.
3. **Token próprio** no Vault e nos segredos da função, em vez da chave de serviço, porque o `pg_net` guarda o cabeçalho numa tabela até enviar. O token só serve para disparar uma rodada.
4. **API do Resend, não SMTP**, para ter a chave de idempotência: se o registro falhar depois do envio, repetir não manda outro e-mail.
5. **Endereços de exemplo são dispensados**, porque as contas do seed usam `.example` e cada devolução pesa contra o remetente.
6. **Sem chave local.** A pilha local não tem `RESEND_API_KEY`, então nunca envia.

## Risks / Trade-offs

- [Cota diária acaba] → a rodada para, e os avisos tentam de novo por 24 horas. E-mails de conta dividem a mesma cota.
- [Excluir a notificação do último envio apaga a contagem de uma hora] → no pior caso, um e-mail a mais.

## Migration Plan

Passo a passo no `README.md`: domínio e chave no Resend, segredos, função, migração, Vault e SMTP do Auth. Sem o Vault, a rotina não faz nada. Para desligar: `select cron.unschedule('disparar-avisos')`.
