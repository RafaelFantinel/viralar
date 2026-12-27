# avisos-por-email Specification

## Purpose
TBD - created by archiving change avisos-por-email. Update Purpose after archive.

## Requirements

### Requirement: Aviso de novidade por e-mail
A organização com o canal E-mail marcado SHALL receber um e-mail quando tiver notificações novas não lidas, em até cerca de cinco minutos. Cada organização MUST receber no máximo um e-mail por hora, com as novidades agrupadas. Notificações já lidas, com mais de 24 horas ou anteriores a esta função MUST NOT gerar e-mail.

#### Scenario: Interesse novo
- **WHEN** chega um interesse para uma organização com E-mail marcado
- **THEN** ela recebe um e-mail que diz quantas novidades há e leva ao painel

#### Scenario: Vários em sequência
- **WHEN** chegam três interesses menos de uma hora depois do último e-mail
- **THEN** nada é enviado na hora, e o próximo e-mail reúne os três

#### Scenario: Canal desmarcado
- **WHEN** chega um interesse para uma organização com E-mail desmarcado
- **THEN** nenhum e-mail é enviado, e marcar a opção depois não envia os antigos

#### Scenario: Isolamento entre organizações
- **WHEN** a ONG Focinho Livre e Dora Meireles têm novidades
- **THEN** cada uma recebe só a contagem das próprias, no próprio e-mail

### Requirement: Conteúdo sem dados pessoais
O e-mail MUST conter só a quantidade de novidades, o link do painel e como deixar de receber. Nome, contato, respostas do interessado e nome do animal MUST NOT aparecer.

#### Scenario: Corpo do e-mail
- **WHEN** Ana Souza envia interesse por Tonha
- **THEN** o e-mail não cita Ana nem Tonha

### Requirement: Falha no envio não afeta o interesse
O interesse SHALL ficar gravado mesmo que o e-mail falhe. O envio SHALL ser tentado de novo por até 24 horas, sem repetir um e-mail já aceito. Só o agendamento do servidor MUST conseguir disparar os envios.

#### Scenario: Fornecedor fora do ar
- **WHEN** o Resend não responde
- **THEN** o interesse aparece no painel e o aviso é tentado de novo na rodada seguinte

#### Scenario: Chamada de fora
- **WHEN** alguém chama a função de envio sem o token do agendamento
- **THEN** o pedido é recusado e nada é enviado
