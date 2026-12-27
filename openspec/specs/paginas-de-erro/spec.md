# paginas-de-erro Specification

## Purpose
Dar uma saída clara, em português e no visual do app, a quem abre um endereço que não existe ou encontra uma falha inesperada.

## Requirements

### Requirement: Endereço inexistente na área pública
Um endereço que não existe SHALL responder com o código 404 e mostrar "Página não encontrada", com o topo e o rodapé da área pública e links para a vitrine e para Entrar.

#### Scenario: Endereço errado
- **WHEN** alguém abre `/nao-existe`
- **THEN** vê "Página não encontrada" em português, com os links "Ver animais para adoção" e "Entrar no painel"

### Requirement: Endereço inexistente no painel
Com sessão, um endereço do painel que não existe SHALL mostrar "Página não encontrada" dentro do painel, com o menu e um link para o início. Sem sessão, SHALL levar para Entrar, como as outras telas do painel.

#### Scenario: Com sessão
- **WHEN** a organização abre `/painel/nao-existe`
- **THEN** o menu do painel continua visível e a tela tem o link "Voltar ao início"

#### Scenario: Sem sessão
- **WHEN** alguém sem sessão abre `/painel/nao-existe`
- **THEN** vai para Entrar

### Requirement: Falha inesperada com saída
Uma falha ao mostrar uma tela SHALL ser trocada por "Algo deu errado", com um botão "Tentar de novo" e um link de volta, mantendo o topo ou o menu da área quando eles não falharam. A tela MUST NOT mostrar mensagem, código ou caminho internos, e o erro SHALL ir para o registro do navegador.

#### Scenario: Falha numa tela do painel
- **WHEN** uma tela do painel falha ao ser mostrada
- **THEN** o menu continua, a tela mostra "Algo deu errado" sem o texto do erro, e o erro aparece no registro do navegador

#### Scenario: Tentar de novo
- **WHEN** a pessoa usa "Tentar de novo" e a causa já passou
- **THEN** a tela volta a aparecer

#### Scenario: Falha no app inteiro
- **WHEN** a falha acontece antes de o topo ou o menu aparecerem
- **THEN** a pessoa vê "Algo deu errado" em português, no visual do app

### Requirement: Registro inexistente com estado claro
Um animal ou interessado que não existe, ou que a pessoa não pode ver, SHALL mostrar uma tela com título e link de volta, com o mesmo texto nos dois casos.

#### Scenario: Animal público inexistente
- **WHEN** alguém abre `/animais/xyz`
- **THEN** vê "Este animal não está mais na vitrine" e um link para a vitrine

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles abre o endereço de um interessado da ONG Focinho Livre e o de um interessado que não existe
- **THEN** as duas telas mostram "Não encontramos este registro", sem dizer que um deles existe
