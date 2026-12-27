## Why

`/privacidade` promete apagar pedidos encerrados depois de 180 dias, mas no servidor ninguém apaga. Dados de interessados ficam guardados além do prazo informado.

## What Changes

- Uma rotina diária no banco apaga as solicitações encerradas há mais de 180 dias e sem adoção ligada, sem depender de alguém abrir o app.
- Avisos do pedido apagado saem junto; o histórico do animal continua, sem identificar a pessoa.
- Um teste compara o prazo do banco com o do domínio.

Fora do escopo: prazo para lares, contas inativas e organizações excluídas; mudar o prazo provisório; ligar a rotina nos projetos hospedados (acontece ao aplicar a migração).

## Capabilities

### New Capabilities
- `retencao-de-dados`: por quanto tempo os dados de interessados ficam guardados e como são apagados quando o prazo vence.

### Modified Capabilities
- `interessados-e-adocoes`: a exclusão por prazo deixa de acontecer ao abrir o app.

## Impact

- Banco: migração com a função de limpeza e o agendamento por `pg_cron`.
- Testes em `tests/integration/supabase/`, `.lgpd/gaps.md` e `AGENTS.md`. Nenhuma tela nem contrato muda.
