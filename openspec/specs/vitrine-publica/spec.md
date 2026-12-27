# vitrine-publica Specification

## Purpose

Mostrar a qualquer pessoa, sem login, os animais que as organizações escolheram pôr na vitrine, e levar quem se interessa até o formulário que chega só à organização dona do animal.

## Requirements

### Requirement: Vitrine mostra só animais disponíveis e compartilhados na vitrine
A vitrine pública SHALL listar apenas animais com status Disponível e compartilhamento Vitrine, de todas as organizações. Animais Privados, só da Rede, reservados, em tratamento, indisponíveis ou adotados MUST NOT aparecer.

#### Scenario: Dados iniciais da demonstração
- **WHEN** uma pessoa sem login abre a vitrine com o banco local recém-criado a partir do seed
- **THEN** a vitrine mostra 35 animais: 15 da ONG Focinho Livre, 8 de Dora Meireles e 12 de Caio Brandão

#### Scenario: Animal privado fica de fora
- **WHEN** o animal Zeca (Privado) existe no cadastro da ONG Focinho Livre
- **THEN** Zeca não aparece na vitrine nem na busca

### Requirement: Barra da rede mostra a soma por organização e filtra a grade
Abaixo do hero, a vitrine SHALL mostrar o total disponível e uma faixa por organização com sua cor, nome, cidade e quantidade, com largura proporcional à quantidade. Tocar numa faixa SHALL alternar o filtro daquela organização.

#### Scenario: Filtrar por organização pela barra
- **WHEN** a pessoa toca na faixa de Dora Meireles
- **THEN** a grade passa a mostrar só os 8 animais de Dora Meireles e a faixa fica marcada como selecionada

#### Scenario: Desmarcar a organização
- **WHEN** a pessoa toca de novo na faixa já selecionada
- **THEN** o filtro de organização é retirado e a grade volta a mostrar todas

### Requirement: Filtros, busca e ordenação da vitrine
A vitrine SHALL filtrar por espécie, porte, faixa de idade, localização, sexo e convívio, buscar por nome, raça, espécie ou cidade sem diferenciar acentos e maiúsculas, e ordenar por "Chegaram agora" (padrão), "Quem espera há mais tempo" ou "Nome (A a Z)".

#### Scenario: Busca ignora acentos
- **WHEN** a pessoa busca "pacoca"
- **THEN** o animal Paçoca aparece no resultado se estiver na vitrine

#### Scenario: Nenhum resultado
- **WHEN** a combinação de filtros não encontra animais
- **THEN** a tela mostra "Nenhum animal com esses filtros" e um botão para limpar os filtros

### Requirement: Filtros da vitrine ficam no endereço
Filtros, busca, ordenação diferente da padrão e o modo favoritos SHALL ser refletidos nos parâmetros do endereço, e abrir um endereço com esses parâmetros SHALL restaurar o mesmo estado.

#### Scenario: Link compartilhado com filtro
- **WHEN** alguém abre a vitrine com `?especie=gato&org=dora`
- **THEN** a grade mostra só gatos de Dora Meireles e os filtros aparecem marcados

### Requirement: Grade paginada em blocos de 12
A grade SHALL mostrar 12 animais e um botão "Mostrar mais" com quantos faltam; ao usá-lo, SHALL acrescentar mais 12 e levar o foco ao primeiro animal novo.

#### Scenario: Mostrar mais
- **WHEN** há 35 resultados e a pessoa toca em "Mostrar mais"
- **THEN** a grade passa a mostrar 24 animais e o foco vai para o 13º

### Requirement: Favoritos no navegador
Cada cartão SHALL ter um botão de favoritar que alterna o estado e persiste no navegador. O modo "Favoritos" SHALL mostrar só os favoritados ou, se não houver nenhum, o aviso "Nenhum favorito ainda".

#### Scenario: Favoritar e filtrar
- **WHEN** a pessoa favorita Tonha e ativa o modo Favoritos
- **THEN** a grade mostra só Tonha, e continua mostrando depois de recarregar a página

### Requirement: Cartão do animal mostra a organização e a espera longa
Cada cartão SHALL mostrar foto, nome, resumo, raça e porte, nome e cor da organização e cidade. Animais na vitrine há mais de 90 dias SHALL ter a etiqueta "Espera há N meses".

#### Scenario: Animal esperando há muito tempo
- **WHEN** Tonha está na vitrine há 196 dias
- **THEN** o cartão dela mostra "Espera há 6 meses"

### Requirement: Página pública do animal
A página do animal SHALL mostrar fotos, resumo, cidade, tempo de espera, rotina, história, convivência, saúde, a organização responsável com link para seus animais, até 4 animais semelhantes da mesma espécie e o botão "Quero adotar".

#### Scenario: Animal fora da vitrine
- **WHEN** alguém abre a página de um animal que foi adotado, reservado ou não está na vitrine
- **THEN** a tela mostra "Este animal não está mais na vitrine" e não expõe nenhum dado do animal

#### Scenario: Endereço do animal
- **WHEN** a pessoa toca no nome de um cartão
- **THEN** abre a página do animal em um endereço próprio que pode ser compartilhado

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

### Requirement: Encontrar meu par sugere com motivo
A tela "Encontrar meu par" SHALL pedir espécie, porte, perfil e cidade opcional e, com os campos obrigatórios preenchidos, SHALL listar até 9 animais da vitrine por compatibilidade, cada um com a nota e os motivos. Animais com impedimento de convivência SHALL ficar fora da lista, com a contagem informada.

#### Scenario: Sugestões atualizam ao mudar o perfil
- **WHEN** a pessoa completa os campos obrigatórios e muda a moradia
- **THEN** a lista é recalculada sem precisar enviar de novo

#### Scenario: Empate
- **WHEN** dois animais têm a mesma nota
- **THEN** quem espera há mais tempo aparece antes

### Requirement: Respostas do perfil ficam só na sessão do navegador
As respostas de "Encontrar meu par" SHALL ser guardadas apenas na sessão do navegador e SHALL vir preenchidas no formulário de interesse, com o aviso de que foram trazidas.

#### Scenario: Perfil reaproveitado
- **WHEN** a pessoa preenche "Encontrar meu par" e depois abre "Quero adotar" de um animal
- **THEN** moradia, rotina e cidade já vêm preenchidas e aparece o aviso para conferir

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

#### Scenario: Quem envia os e-mails
- **WHEN** alguém abre `/privacidade`
- **THEN** a página diz que o Resend, empresa dos Estados Unidos, envia os e-mails das organizações, e que o aviso de pedido não leva os dados de quem pediu

### Requirement: Conteúdo público no HTML inicial
A vitrine e o perfil de um animal SHALL chegar prontos no HTML, com nome, foto e organização, e o perfil com o próprio título. Depois de abrir, a tela SHALL conferir com o banco e mostrar a situação atual. Se essa conferência falhar, o conteúdo recebido SHALL continuar na tela.

#### Scenario: Perfil aberto por link
- **WHEN** alguém abre o endereço de Tonha
- **THEN** o HTML já traz o nome, a foto e o título "Tonha para adoção"

#### Scenario: Endereço com filtros
- **WHEN** alguém abre a vitrine com filtro de gatos no endereço
- **THEN** a tela mostra só os gatos depois de carregar

#### Scenario: Animal que acabou de sair
- **WHEN** o HTML recebido ainda mostra um animal que já foi reservado
- **THEN** a tela o troca por "Este animal não está mais na vitrine"
