# Plano 8: avisos por e-mail para a organização

**Objetivo:** a organização recebe um e-mail quando chega um interesse novo ou um pedido de ajuda da rede, conforme a preferência salva em Ajustes.
**Depende de:** plano 7 (SMTP escolhido e contratado).

## Por quê

Hoje e-mail e WhatsApp são só preferências salvas (`AGENTS.md` §7). Sem aviso, a ONG só fica sabendo de um interessado quando abre o painel, e o adotante espera.

## Tarefas

1. **Disparo.** Gatilho em `notificacoes` (ou *Database Webhook*) chama uma Edge Function, que envia pelo SMTP. Falha no envio não pode desfazer o interesse.
   *Verificar:* teste da função com o SMTP simulado; interesse gravado mesmo com envio falhando.
2. **Preferência.** Respeitar o que a organização marcou em Ajustes, incluindo "não receber".
3. **Conteúdo mínimo.** O e-mail diz que chegou um interesse e leva ao painel. Não leva nome, contato nem respostas do interessado, que só a organização dona vê, e dentro do app.
   *Verificar:* teste de que o corpo não contém dados do interessado.
4. **Limite.** Agrupar avisos para não mandar um e-mail por interesse em sequência.
5. **LGPD.** O SMTP entra como operador em `.lgpd/gaps.md` e em `/privacidade` (com nova `VERSAO_PRIVACIDADE`).

## Fora do escopo

WhatsApp, que exige outro fornecedor e outra avaliação; e-mail para o adotante.

## Pronto quando

Em homologação, um interesse gera um e-mail para a organização que tem a preferência ligada, e nenhum para a que não tem.
