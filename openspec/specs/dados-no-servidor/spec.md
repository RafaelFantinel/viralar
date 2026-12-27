# dados-no-servidor Specification

## Purpose

Guardar os dados da rede num servidor compartilhado por todos os navegadores, com o isolamento entre organizações e as regras de acesso público aplicados pelo próprio banco, e não pela tela.

## Requirements

### Requirement: Dados compartilhados entre navegadores
Tudo o que uma organização grava SHALL ficar no servidor e aparecer em qualquer navegador em que ela entrar. O que vai para a vitrine SHALL aparecer para qualquer visitante, em qualquer navegador.

#### Scenario: Outro navegador
- **WHEN** a organização cadastra um animal com Vitrine pública e Disponível num computador
- **THEN** um visitante em outro computador vê esse animal na vitrine

#### Scenario: Entrar de outro aparelho
- **WHEN** a organização muda o status de um animal no computador e depois entra pelo celular
- **THEN** o celular mostra o status novo

### Requirement: Isolamento entre organizações aplicado pelo servidor
Toda leitura de gestão MUST devolver só registros da organização da conta, e toda alteração de registro de outra organização MUST ser recusada pelo servidor com "Este registro não existe no seu ambiente.", mesmo quando o pedido não vem das telas do app.

#### Scenario: Pedido direto ao servidor
- **WHEN** a conta de Dora Meireles envia ao servidor, sem passar pelas telas, uma leitura de todas as solicitações
- **THEN** recebe só as solicitações dos animais de Dora Meireles

#### Scenario: Alterar animal de outra organização
- **WHEN** a conta de Dora Meireles pede para mudar o status de Tonha (ONG Focinho Livre)
- **THEN** a operação é recusada e Tonha não muda

#### Scenario: Registrar adoção de solicitação de outra organização
- **WHEN** a conta de Dora Meireles pede para registrar a adoção de uma solicitação da ONG Focinho Livre
- **THEN** a operação é recusada e nada muda

#### Scenario: Duas organizações novas
- **WHEN** duas organizações recém-criadas cadastram um animal e um lar cada uma
- **THEN** cada uma vê só o próprio animal e o próprio lar em Animais e Lares

### Requirement: Sem conta, nada de gestão
Sem uma conta com sessão válida, toda leitura ou alteração de gestão MUST ser recusada com "Entre na sua conta para continuar.", e nenhum dado de gestão MUST ser devolvido.

#### Scenario: Sessão expirada
- **WHEN** a sessão expira e a tela pede os interessados
- **THEN** o pedido é recusado e nenhum interessado é devolvido

### Requirement: Leitura pública limitada à vitrine
Visitantes sem conta MUST receber só animais Disponíveis em Vitrine pública e os dados públicos das organizações (nome, tipo, cidade, UF, cor e apresentação). Animais de Rede ou Privados, lares, solicitações, movimentações, notificações, adoções e o contato das organizações MUST NOT ser devolvidos a visitantes.

#### Scenario: Animal da rede para o público
- **WHEN** um visitante pede Tigre (Rede)
- **THEN** não recebe o animal

#### Scenario: Visitante tenta ler solicitações
- **WHEN** um visitante pede ao servidor a lista de solicitações
- **THEN** não recebe nenhuma

#### Scenario: Lar do animal na vitrine
- **WHEN** um visitante abre um animal da vitrine que está num lar temporário
- **THEN** a resposta não diz em que lar o animal está

### Requirement: Visibilidade entre organizações da rede
Para uma organização com conta, SHALL ser visíveis os próprios animais e os de outras com Rede ou Vitrine, exceto adotados. Privados de outra organização MUST NOT ser visíveis, e animais de outra organização MUST NOT trazer o lar.

#### Scenario: Privado de parceira
- **WHEN** Dora Meireles pede um animal Privado da ONG Focinho Livre
- **THEN** não recebe o animal

#### Scenario: Contato de parceira
- **WHEN** Dora Meireles lê organizações, indicadores ou um animal da ONG Focinho Livre
- **THEN** recebe só nome, tipo, cidade, UF, cor e apresentação da ONG

### Requirement: Envio de interesse sem conta
Um visitante SHALL poder enviar interesse por um animal Disponível em Vitrine pública depois de uma verificação contra robôs, conferida pelo servidor. Sem verificação válida, ou se ela não puder ser conferida, o envio MUST ser recusado e nada MUST ser gravado. O banco MUST NOT aceitar o envio direto de visitantes nem de contas. O envio MUST ser recusado com "Este animal não está mais disponível para adoção." para qualquer outro animal, e quem enviou MUST NOT conseguir ler de volta a solicitação nem as de outras pessoas.

#### Scenario: Interesse aceito
- **WHEN** um visitante envia interesse válido por Tonha, que está na vitrine
- **THEN** a solicitação aparece em Interessados da ONG Focinho Livre, com uma notificação, e em nenhuma outra organização

#### Scenario: Animal fora da vitrine
- **WHEN** um visitante envia interesse por Tigre (Rede)
- **THEN** o envio é recusado e nenhuma solicitação é criada

#### Scenario: Interesse repetido
- **WHEN** o mesmo e-mail envia interesse de novo pelo mesmo animal com uma solicitação ainda aberta
- **THEN** o envio é recusado com "Você já enviou interesse por…"

#### Scenario: Verificação recusada
- **WHEN** um pedido chega com uma verificação vazia, vencida ou inventada
- **THEN** o envio é recusado com "Não conseguimos confirmar que você é uma pessoa. Tente de novo." e nenhuma solicitação é criada

#### Scenario: Pedido direto ao banco
- **WHEN** um robô chama a função de envio do banco com a chave pública
- **THEN** o pedido é recusado e nenhuma solicitação é criada

### Requirement: Indicadores da rede só agregados
Os indicadores da rede SHALL ser calculados no servidor a partir dos dados de todas as organizações e MUST devolver só totais e séries por organização, sem nome, contato ou perfil de interessados e sem registros individuais.

#### Scenario: Indicadores para uma parceira
- **WHEN** Dora Meireles abre Indicadores
- **THEN** vê os totais da rede e as adoções por organização, sem nenhum dado de interessado de outra organização

### Requirement: Operações atômicas no servidor
Uma operação que altera mais de um registro MUST gravar tudo ou nada. Se falhar no meio, os dados MUST ficar como estavam antes dela.

#### Scenario: Registrar adoção
- **WHEN** a adoção de uma solicitação é registrada
- **THEN** a solicitação vira adotada, o animal vira adotado e sai da vitrine, as outras solicitações abertas do animal são encerradas e a movimentação é registrada, tudo junto

#### Scenario: Falha no meio da adoção
- **WHEN** a gravação da adoção falha depois de alterar a solicitação
- **THEN** a solicitação, o animal e as outras solicitações continuam como antes

### Requirement: Status adotado só pela adoção
O status "adotado" MUST mudar só ao registrar uma adoção ou uma devolução. Qualquer outro pedido que tente pôr ou tirar um animal de "adotado" MUST ser recusado pelo servidor.

#### Scenario: Mudar status para adotado direto
- **WHEN** a organização pede ao servidor para mudar o status de um animal dela para "adotado" sem registrar adoção
- **THEN** o pedido é recusado e o status não muda

### Requirement: Datas definidas pelo servidor
Datas de criação, encerramento, movimentação e notificação SHALL ser definidas pelo servidor, e não pelo relógio do navegador.

#### Scenario: Relógio do computador errado
- **WHEN** o relógio do computador da pessoa está um mês adiantado e ela envia interesse
- **THEN** a solicitação fica com a data e hora do servidor

### Requirement: Falha de conexão
Quando o servidor não responder, a tela SHALL mostrar uma mensagem genérica de falha, sem detalhe interno, e o detalhe SHALL ir só para o registro de erros.

#### Scenario: Sem internet
- **WHEN** a organização tenta salvar um animal sem conexão
- **THEN** a tela mostra "Algo deu errado. Recarregue a página e tente de novo." e o animal não é dado como salvo

### Requirement: Configuração do servidor obrigatória
O app SHALL usar sempre o servidor de dados. Sem o endereço e a chave pública do servidor configurados, o build de produção MUST falhar com uma mensagem que diz quais configurações faltam, e o app em desenvolvimento MUST mostrar o mesmo erro. Quando o servidor de dados não é o local, a chave pública da verificação contra robôs também MUST estar configurada. Em nenhum caso o app MUST abrir com dados fictícios guardados no navegador.

#### Scenario: Build sem configuração
- **WHEN** alguém gera o build de produção sem o endereço e a chave pública do servidor
- **THEN** o build para antes de compilar e a mensagem diz quais das duas configurações faltam

#### Scenario: Build com configuração
- **WHEN** alguém gera o build de produção com as duas configurações
- **THEN** o build termina sem esse erro

#### Scenario: Desenvolvimento sem configuração
- **WHEN** o app roda em desenvolvimento sem as configurações e alguém abre a vitrine
- **THEN** aparece o erro dizendo o que configurar, e nenhuma organização ou animal fictício é mostrado

#### Scenario: Projeto hospedado sem a verificação contra robôs
- **WHEN** alguém gera o build de produção para um servidor hospedado sem a chave pública da verificação
- **THEN** o build para antes de compilar e a mensagem diz o nome da configuração que falta

### Requirement: Rede fictícia antiga sai do navegador
Na primeira carga, o app SHALL apagar do navegador a rede fictícia que a demonstração tinha guardado. Favoritos e respostas de "Encontrar meu par" MUST continuar como estavam, e nenhum dado do servidor MUST mudar.

#### Scenario: Navegador com a demonstração antiga
- **WHEN** um navegador que guardou a demonstração e dois favoritos abre o app
- **THEN** a demonstração guardada some e os dois favoritos continuam marcados

#### Scenario: Isolamento entre organizações
- **WHEN** a rede fictícia guardada no navegador traz animais e solicitações com os identificadores de animais da ONG Focinho Livre e de Dora Meireles
- **THEN** depois da limpeza os animais, solicitações e lares das duas no servidor continuam iguais, e nenhuma vê dados da outra

### Requirement: Páginas públicas guardadas no servidor
O servidor SHALL guardar para todos os visitantes só o que um visitante sem conta pode ver. Dado de gestão, contato, interessado ou animal fora da vitrine MUST NOT entrar no que é guardado. Mudança que ponha, tire ou altere um animal da vitrine, dado público de uma organização ou a exclusão dela SHALL renovar as páginas públicas em seguida. Falha na renovação MUST NOT desfazer a mudança, e o conteúdo guardado MUST vencer sozinho.

#### Scenario: Animal reservado
- **WHEN** a ONG Focinho Livre muda Tonha para Reservado
- **THEN** a visita seguinte recebe a vitrine e o perfil sem Tonha

#### Scenario: Isolamento
- **WHEN** Dora Meireles está com a conta aberta e outra pessoa visita a vitrine
- **THEN** o conteúdo guardado não traz nada privado, da rede ou de contato de nenhuma organização

#### Scenario: Interesse em animal que saiu
- **WHEN** alguém envia interesse a partir de uma página guardada antes de o animal ser reservado
- **THEN** o banco recusa com "Este animal não está mais disponível para adoção."
