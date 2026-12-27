## MODIFIED Requirements

### Requirement: Formulário de interesse chega só à organização dona
O formulário SHALL pedir contato, cidade, perfil da casa e rotina, mensagem opcional e a declaração de maioridade e de leitura do aviso de privacidade, cuja versão e data MUST ser gravadas. O formulário SHALL ter uma verificação contra robôs. Uma opção separada, desmarcada por padrão, SHALL perguntar se a pessoa aceita ser considerada para outros animais da mesma organização. Ao enviar, a solicitação MUST ser entregue só à organização dona do animal e a pessoa SHALL ver a confirmação com o nome da organização.

#### Scenario: Envio aceito
- **WHEN** Ana preenche o formulário de Tonha corretamente e envia
- **THEN** aparece "Pronto, Ana. ONG Focinho Livre recebeu seu interesse." e a solicitação entra como Nova no painel da ONG Focinho Livre

#### Scenario: Sem concluir a verificação
- **WHEN** a pessoa envia antes de a verificação contra robôs terminar
- **THEN** aparece "Conclua a verificação para enviar." e nada é enviado

#### Scenario: Formulário sem aviso de demonstração
- **WHEN** alguém abre o formulário de interesse
- **THEN** ele não diz que é uma demonstração nem que o pedido fica só no navegador

#### Scenario: Confirmação sem aviso de demonstração
- **WHEN** a confirmação do envio aparece
- **THEN** ela diz que a organização vai entrar em contato pelo WhatsApp ou e-mail informado, e não diz que o pedido ficou só no navegador

#### Scenario: Isolamento entre organizações
- **WHEN** Ana envia interesse por um animal da ONG Focinho Livre
- **THEN** Dora Meireles e Caio Brandão não veem a solicitação, os dados de Ana nem a notificação

#### Scenario: Interesse repetido
- **WHEN** o mesmo e-mail já tem solicitação aberta para o mesmo animal
- **THEN** o envio é recusado com a mensagem "Você já enviou interesse por {nome}…" e nada é criado

#### Scenario: Campos inválidos
- **WHEN** a pessoa envia sem nome, com e-mail inválido, WhatsApp fora do padrão ou sem a declaração
- **THEN** cada campo com problema mostra a mensagem própria e nada é enviado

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

#### Scenario: Verificação contra robôs no aviso
- **WHEN** alguém abre `/privacidade`
- **THEN** a página diz que a Cloudflare confere se o envio parte de uma pessoa e quais dados técnicos recebe para isso

#### Scenario: Conta excluída no aviso
- **WHEN** alguém abre `/privacidade`
- **THEN** a página diz que excluir a conta de uma organização apaga também os pedidos que ela recebeu
