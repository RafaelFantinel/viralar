# acesso-organizacao Specification

## Purpose

Permitir que uma organização entre no seu próprio ambiente, crie um ambiente novo e saia dele, garantindo que as telas do painel só abram para quem está com uma sessão de organização.

## Requirements

### Requirement: Entrar com conta de demonstração
A tela Entrar SHALL listar as organizações existentes como contas de demonstração; escolher uma SHALL abrir o painel daquela organização.

#### Scenario: Entrar como Dora Meireles
- **WHEN** a pessoa escolhe a conta de Dora Meireles
- **THEN** o painel abre no Início com o nome, o tipo e a cor de Dora Meireles

### Requirement: Entrar com e-mail
A tela Entrar SHALL aceitar o e-mail de uma organização existente, sem diferenciar maiúsculas e acentos. A senha é obrigatória no formulário, mas MUST NOT ser conferida nesta fase, e a tela SHALL dizer isso.

#### Scenario: E-mail desconhecido
- **WHEN** a pessoa informa um e-mail que não pertence a nenhuma organização
- **THEN** a tela mostra "Não foi possível entrar…", sem dizer se o e-mail existe, e continua em Entrar

### Requirement: Criar ambiente de organização
A tela Criar ambiente SHALL pedir tipo (ONG ou protetor), nome, responsável, cidade, UF de duas letras, WhatsApp, e-mail e compartilhamento padrão; ao criar, SHALL abrir o painel da nova organização vazio, com cor atribuída.

#### Scenario: Ambiente novo
- **WHEN** a pessoa cria o ambiente "Patas do Sul" com dados válidos
- **THEN** o painel abre em "Boas-vindas, Patas do Sul" com os primeiros passos e nenhum animal

#### Scenario: E-mail já usado
- **WHEN** o e-mail informado já pertence a uma organização
- **THEN** a criação é recusada com "Já existe uma conta com este e-mail…"

#### Scenario: Isolamento entre organizações
- **WHEN** a nova organização abre Animais, Lares, Interessados ou Adoções
- **THEN** nenhum registro das outras organizações aparece

### Requirement: Painel exige sessão de organização
Toda rota do painel MUST redirecionar para Entrar quando não houver organização na sessão.

#### Scenario: Acesso direto sem sessão
- **WHEN** alguém sem sessão abre `/painel/interessados`
- **THEN** é levado para Entrar, sem ver nenhum dado do painel

### Requirement: Sair ou trocar de conta
O menu do painel SHALL ter "Sair ou trocar de conta", que encerra a sessão e leva para Entrar.

#### Scenario: Trocar de organização
- **WHEN** Dora Meireles sai e entra como Caio Brandão
- **THEN** o painel mostra só os dados de Caio Brandão

### Requirement: Navegação pública reflete a sessão
O topo das páginas públicas SHALL mostrar "Meu painel" quando houver organização na sessão e "Entrar" quando não houver.

#### Scenario: Visitante logado na vitrine
- **WHEN** uma organização com sessão abre a vitrine
- **THEN** o topo mostra "Meu painel" no lugar de "Entrar"

### Requirement: Recomeçar demonstração
Em Ajustes, "Recomeçar demonstração" SHALL pedir confirmação e, confirmado, SHALL apagar tudo o que foi feito no navegador, voltar aos dados iniciais e levar para Entrar.

#### Scenario: Recomeçar
- **WHEN** a organização confirma "Apagar e recomeçar"
- **THEN** cadastros, fotos e solicitações criados somem e a vitrine volta a mostrar os 35 animais iniciais
