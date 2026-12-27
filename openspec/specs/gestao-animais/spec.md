# gestao-animais Specification

## Purpose

Dar a cada organização, no próprio ambiente, o cadastro centralizado dos seus animais, o controle de status e de compartilhamento, os lares temporários e o histórico do que aconteceu com cada animal.

## Requirements

### Requirement: Início mostra o que precisa de atenção
O Início do painel SHALL mostrar pendências (interessados sem primeira resposta, lares ocupados que terminam em até 14 dias, animais na vitrine há mais de 90 dias sem interessado), interessados recentes, situação por status e últimas movimentações. Sem animais, SHALL mostrar os primeiros passos.

#### Scenario: Nada pendente
- **WHEN** não há nenhuma das pendências
- **THEN** o Início mostra "Nada pendente por aqui."

### Requirement: Lista de animais da organização
A tela Animais SHALL listar só os animais da organização, com contagem por status que também filtra, busca por nome ou raça, filtros de espécie e de compartilhamento, e os modos Mosaico e Lista.

#### Scenario: Filtrar por status pelo contador
- **WHEN** a organização toca em "Reservados"
- **THEN** a lista mostra só os animais reservados dela

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles abre Animais
- **THEN** nenhum animal da ONG Focinho Livre ou de Caio Brandão aparece, nem pela busca

### Requirement: Cadastro e edição de animal
O formulário SHALL pedir fotos, identificação, convivência e rotina, saúde e, no cadastro novo, status e compartilhamento (padrão da organização). Nome, espécie, sexo, porte e idade são obrigatórios. Salvar SHALL registrar a movimentação de entrada ou de edição.

#### Scenario: Cadastro novo
- **WHEN** a organização cadastra "Bento" com os campos obrigatórios
- **THEN** Bento aparece em Animais e o histórico dele mostra "Bento entrou no cadastro"

#### Scenario: Campo obrigatório vazio
- **WHEN** a organização tenta salvar sem nome
- **THEN** o campo mostra "Dê um nome, mesmo que provisório." e nada é salvo

### Requirement: Fotos do animal
O formulário SHALL aceitar até 5 fotos JPG, PNG ou WebP, por seleção ou arrastando, reduzidas para no máximo 800 px no maior lado; a primeira é a capa, e qualquer outra pode virar capa ou ser removida.

#### Scenario: Arquivo de tipo inválido
- **WHEN** a organização escolhe um PDF
- **THEN** aparece "Use fotos em JPG, PNG ou WebP." e o arquivo é ignorado

#### Scenario: Mais de 5 fotos
- **WHEN** a organização escolhe fotos além do limite
- **THEN** ficam as primeiras até completar 5 e aparece o aviso do limite

### Requirement: Ficha do animal
A ficha SHALL mostrar dados, as abas Perfil, Interessados e Histórico, os controles de status, compartilhamento e local, e a explicação de onde o animal aparece. A ficha de um animal de parceiro SHALL mostrar só o perfil, sem gestão.

#### Scenario: Animal de outra organização compartilhado na rede
- **WHEN** Dora Meireles abre a ficha de Tigre (ONG Focinho Livre, Rede)
- **THEN** vê o perfil de Tigre, mas não os interessados, o histórico nem os controles

#### Scenario: Animal privado de outra organização
- **WHEN** Dora Meireles abre o endereço da ficha de Zeca (ONG Focinho Livre, Privado)
- **THEN** a tela mostra que o registro não foi encontrado

### Requirement: Status manual do animal
A organização SHALL poder mudar o status entre Disponível, Reservado, Em tratamento e Indisponível. Adotado MUST NOT ser escolhido manualmente nem desfeito por esse controle. Cada mudança SHALL gerar movimentação.

#### Scenario: Tirar da vitrine por tratamento
- **WHEN** a organização muda Tonha para Em tratamento
- **THEN** Tonha sai da vitrine e o histórico mostra "Status mudou de Disponível para Em tratamento"

### Requirement: Compartilhamento por animal
A organização SHALL escolher, por animal, Privado, Rede ou Vitrine. A mudança SHALL valer na hora para a vitrine e para a rede e SHALL gerar movimentação.

#### Scenario: Tornar privado
- **WHEN** a organização muda Canela para Privado
- **THEN** Canela some da vitrine e da tela Rede das outras organizações

### Requirement: Lares temporários
A tela Lares SHALL listar os lares da organização com vagas, ocupantes, espécies aceitas, prazo e contato, e permitir cadastrar, editar, pausar, excluir e levar um animal. Excluir SHALL pedir confirmação, devolver os animais do lar para a sede e tirar o nome da pessoa do histórico. Um lar MUST NOT receber animal se estiver pausado, sem vaga ou não aceitar a espécie.

#### Scenario: Lar cheio
- **WHEN** a organização tenta levar um animal para um lar sem vaga
- **THEN** a mudança é recusada informando o motivo "sem vaga"

#### Scenario: Excluir lar ocupado
- **WHEN** a organização exclui um lar com animais
- **THEN** os animais voltam para a sede e o histórico mostra "Foi para o lar de pessoa removida"

#### Scenario: Espécie não aceita
- **WHEN** a organização tenta levar um gato para um lar que só recebe cães
- **THEN** a mudança é recusada informando "não recebe gatos"

#### Scenario: Isolamento entre organizações
- **WHEN** Caio Brandão abre Lares
- **THEN** só aparecem os lares dele

### Requirement: Excluir animal
A organização SHALL poder excluir um animal próprio, com confirmação; a exclusão SHALL remover também solicitações, movimentações, adoções, notificações e os arquivos das fotos ligados a ele.

#### Scenario: Excluir com interessados
- **WHEN** a organização exclui um animal que tem solicitações
- **THEN** o animal, as solicitações e as notificações dele somem do painel

#### Scenario: Excluir com fotos
- **WHEN** a organização exclui um animal que tem fotos
- **THEN** os arquivos das fotos dele não existem mais no servidor

### Requirement: Histórico de movimentações
A tela Movimentações SHALL listar as movimentações da organização agrupadas por dia, da mais recente para a mais antiga, com filtro por tipo.

#### Scenario: Filtrar por tipo
- **WHEN** a organização escolhe o tipo "Lar"
- **THEN** só aparecem mudanças de lar
