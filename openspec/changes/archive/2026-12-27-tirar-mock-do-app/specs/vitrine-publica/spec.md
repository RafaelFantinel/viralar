## MODIFIED Requirements

### Requirement: Vitrine mostra só animais disponíveis e compartilhados na vitrine
A vitrine pública SHALL listar apenas animais com status Disponível e compartilhamento Vitrine, de todas as organizações. Animais Privados, só da Rede, reservados, em tratamento, indisponíveis ou adotados MUST NOT aparecer.

#### Scenario: Dados iniciais da demonstração
- **WHEN** uma pessoa sem login abre a vitrine com o banco local recém-criado a partir do seed
- **THEN** a vitrine mostra 35 animais: 15 da ONG Focinho Livre, 8 de Dora Meireles e 12 de Caio Brandão

#### Scenario: Animal privado fica de fora
- **WHEN** o animal Zeca (Privado) existe no cadastro da ONG Focinho Livre
- **THEN** Zeca não aparece na vitrine nem na busca

### Requirement: Formulário de interesse chega só à organização dona
O formulário SHALL pedir contato, cidade, perfil da casa e rotina, mensagem opcional e a declaração de maioridade e de leitura do aviso de privacidade, cuja versão e data MUST ser gravadas. Uma opção separada, desmarcada por padrão, SHALL perguntar se a pessoa aceita ser considerada para outros animais da mesma organização. Ao enviar, a solicitação MUST ser entregue só à organização dona do animal e a pessoa SHALL ver a confirmação com o nome da organização.

#### Scenario: Envio aceito
- **WHEN** Ana preenche o formulário de Tonha corretamente e envia
- **THEN** aparece "Pronto, Ana. ONG Focinho Livre recebeu seu interesse." e a solicitação entra como Nova no painel da ONG Focinho Livre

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
