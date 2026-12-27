# retencao-de-dados Specification

## Purpose
Garantir que os dados de quem pediu para adotar não fiquem guardados além do prazo informado no aviso de privacidade, sem depender de alguém usar o app.

## Requirements

### Requirement: Pedidos encerrados somem depois do prazo
O servidor SHALL apagar, uma vez por dia, as solicitações encerradas há mais de 180 dias que não tenham adoção ligada, junto com os avisos sobre elas. Solicitações abertas, encerradas dentro do prazo ou ligadas a uma adoção, mesmo devolvida, MUST continuar. O prazo é provisório e MUST ser o mesmo informado em `/privacidade`.

#### Scenario: Prazo vencido
- **WHEN** a rotina roda e há uma solicitação encerrada há 181 dias, uma encerrada há 179 dias e uma encerrada há 181 dias ligada a uma adoção
- **THEN** só a primeira é apagada

#### Scenario: Ninguém abre o app
- **WHEN** uma solicitação passa do prazo e nenhuma pessoa abre o app
- **THEN** ela é apagada mesmo assim

#### Scenario: Todas as organizações
- **WHEN** a ONG Focinho Livre e Dora Meireles têm, cada uma, uma solicitação vencida e uma aberta
- **THEN** as duas vencidas somem, as duas abertas continuam, e nenhuma organização passa a ver dados da outra

### Requirement: Histórico sem a pessoa apagada
Depois da limpeza, movimentações que citavam a pessoa SHALL mostrar "pessoa removida" no lugar do nome, e nenhum aviso MUST levar a uma solicitação que não existe mais.

#### Scenario: Ler o histórico depois da limpeza
- **WHEN** a organização abre Movimentações e Notificações depois de a rotina apagar uma pessoa citada nelas
- **THEN** o histórico mostra "pessoa removida" e o aviso do pedido não aparece

### Requirement: Limpeza fora do alcance de quem usa o app
Visitantes e contas de organizações MUST NOT conseguir disparar a limpeza por prazo.

#### Scenario: Conta tenta disparar
- **WHEN** uma conta de organização ou um visitante pede ao servidor para rodar a limpeza
- **THEN** o pedido é recusado e nada é apagado
