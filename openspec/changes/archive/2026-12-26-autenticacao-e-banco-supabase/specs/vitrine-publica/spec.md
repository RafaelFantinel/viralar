# Spec Delta

## MODIFIED Requirements

### Requirement: Aviso de privacidade e exclusão no navegador
A página `/privacidade` SHALL explicar dados, finalidade, quem vê, prazos e direitos, e permitir apagar tudo o que foi feito no navegador, com confirmação. O rodapé e os formulários de interesse e de cadastro SHALL ter link para ela. No modo real, apagar SHALL remover só o que está no navegador (favoritos e respostas), e a página SHALL dizer que, para apagar um pedido já enviado, a pessoa deve falar com a organização que recebeu o pedido.

#### Scenario: Apagar sem login
- **WHEN** no modo demonstração uma pessoa sem conta confirma "Apagar dados"
- **THEN** pedidos, favoritos e respostas são removidos e a demonstração volta aos dados iniciais

#### Scenario: Apagar no modo real
- **WHEN** no modo real uma pessoa sem conta confirma "Apagar dados"
- **THEN** favoritos e respostas somem deste navegador, os pedidos enviados continuam com as organizações e a página diz como pedir a exclusão deles

#### Scenario: Isolamento entre organizações
- **WHEN** no modo real uma pessoa apaga os dados do navegador
- **THEN** nenhum dado de nenhuma organização muda
