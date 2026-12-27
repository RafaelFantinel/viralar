## MODIFIED Requirements

### Requirement: Aviso de privacidade e exclusão no navegador
A página `/privacidade` SHALL explicar dados, finalidade, quem vê, onde os dados ficam, prazos e direitos, e permitir apagar o que está no navegador, com confirmação. O rodapé e os formulários de interesse e de cadastro SHALL ter link para ela. Apagar SHALL remover só o que está no navegador (favoritos e respostas), e a página SHALL dizer que, para apagar um pedido já enviado, a pessoa deve falar com a organização que recebeu o pedido.

#### Scenario: Apagar sem login
- **WHEN** uma pessoa sem conta confirma "Apagar dados"
- **THEN** favoritos e respostas somem deste navegador

#### Scenario: Apagar no modo real
- **WHEN** uma pessoa sem conta que já enviou um pedido confirma "Apagar dados"
- **THEN** o pedido continua com a organização que o recebeu e a página diz como pedir a exclusão dele

#### Scenario: Página sem aviso de demonstração
- **WHEN** alguém abre `/privacidade`
- **THEN** a página não diz que o serviço é uma demonstração nem que os dados ficam só no navegador

#### Scenario: Isolamento entre organizações
- **WHEN** uma pessoa apaga os dados do navegador
- **THEN** nenhum dado de nenhuma organização muda

#### Scenario: Onde ficam as fotos
- **WHEN** alguém abre `/privacidade`
- **THEN** a página diz que as fotos dos animais ficam no mesmo servidor e que só as de animais na vitrine são públicas
