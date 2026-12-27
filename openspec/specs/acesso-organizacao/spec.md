# acesso-organizacao Specification

## Purpose

Permitir que uma organização entre no seu próprio ambiente, crie um ambiente novo e saia dele, garantindo que as telas do painel só abram para quem está com uma sessão de organização.

## Requirements

### Requirement: Entrar com conta de demonstração
No modo demonstração, a tela Entrar SHALL listar as organizações existentes como contas de demonstração; escolher uma SHALL abrir o painel daquela organização. No modo real, a tela Entrar MUST NOT listar contas nem permitir entrar sem senha.

#### Scenario: Entrar como Dora Meireles
- **WHEN** no modo demonstração a pessoa escolhe a conta de Dora Meireles
- **THEN** o painel abre no Início com o nome, o tipo e a cor de Dora Meireles

#### Scenario: Modo real
- **WHEN** alguém abre Entrar no modo real
- **THEN** a tela mostra só o formulário de e-mail e senha, sem nenhuma organização listada

### Requirement: Entrar com e-mail
A tela Entrar SHALL aceitar o e-mail de uma organização existente, sem diferenciar maiúsculas. No modo real, a senha MUST ser conferida, e e-mail ou senha errados SHALL receber a mesma mensagem, sem dizer qual dos dois falhou. No modo demonstração, a senha continua sem ser conferida, e a tela SHALL dizer isso.

#### Scenario: E-mail desconhecido
- **WHEN** a pessoa informa um e-mail que não pertence a nenhuma organização
- **THEN** a tela mostra "Não foi possível entrar…", sem dizer se o e-mail existe, e continua em Entrar

#### Scenario: Senha errada
- **WHEN** no modo real a pessoa informa o e-mail certo e a senha errada
- **THEN** a tela mostra a mesma mensagem "Não foi possível entrar…" e continua em Entrar

#### Scenario: E-mail e senha certos
- **WHEN** no modo real a pessoa informa o e-mail e a senha da ONG Focinho Livre
- **THEN** o painel abre no Início da ONG Focinho Livre

#### Scenario: Aviso da demonstração
- **WHEN** alguém abre Entrar no modo demonstração
- **THEN** o campo de senha avisa que a senha não é conferida e que não se deve usar uma senha real

### Requirement: Criar ambiente de organização
A tela Criar ambiente SHALL pedir tipo (ONG ou protetor), nome, responsável, cidade, UF de duas letras, WhatsApp, e-mail, senha e compartilhamento padrão; a organização nova SHALL começar vazia, com cor atribuída. No modo real, o painel SHALL abrir só depois que o e-mail for confirmado; no modo demonstração, o painel abre na hora.

#### Scenario: Ambiente novo
- **WHEN** a pessoa cria o ambiente "Patas do Sul" com dados válidos e confirma o e-mail pelo link recebido
- **THEN** o painel abre em "Boas-vindas, Patas do Sul" com os primeiros passos e nenhum animal

#### Scenario: Aguardando confirmação
- **WHEN** no modo real a pessoa envia o cadastro com dados válidos
- **THEN** a tela diz que enviou um link de confirmação para o e-mail informado, e o painel ainda não abre

#### Scenario: E-mail já usado
- **WHEN** no modo real o e-mail informado já pertence a uma organização
- **THEN** a tela mostra a mesma mensagem de link enviado de um cadastro novo, nenhuma organização é criada e a conta existente não muda

#### Scenario: Isolamento entre organizações
- **WHEN** a nova organização abre Animais, Lares, Interessados ou Adoções
- **THEN** nenhum registro das outras organizações aparece

### Requirement: Painel exige sessão de organização
Toda rota do painel MUST redirecionar para Entrar quando não houver organização na sessão. No modo real, o redirecionamento SHALL acontecer no servidor, antes de qualquer conteúdo do painel ser enviado ao navegador.

#### Scenario: Acesso direto sem sessão
- **WHEN** alguém sem sessão abre `/painel/interessados`
- **THEN** é levado para Entrar, sem ver nenhum dado do painel

#### Scenario: Volta depois de entrar
- **WHEN** alguém sem sessão abre `/painel/interessados`, é levado para Entrar e entra
- **THEN** o painel abre em Interessados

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
No modo demonstração, em Ajustes, "Recomeçar demonstração" SHALL pedir confirmação e, confirmado, SHALL apagar tudo o que foi feito no navegador, voltar aos dados iniciais e levar para Entrar. No modo real, Ajustes MUST NOT mostrar essa opção.

#### Scenario: Recomeçar
- **WHEN** no modo demonstração a organização confirma "Apagar e recomeçar"
- **THEN** cadastros, fotos e solicitações criados somem e a vitrine volta a mostrar os 35 animais iniciais

#### Scenario: Modo real
- **WHEN** uma organização abre Ajustes no modo real
- **THEN** não há "Recomeçar demonstração"

### Requirement: Senha da conta
No modo real, a senha SHALL ter pelo menos 8 caracteres, e o cadastro SHALL pedir que ela seja digitada duas vezes iguais. A senha MUST NOT ser guardada nem registrada pelo app.

#### Scenario: Senha curta
- **WHEN** a pessoa tenta criar o ambiente com a senha "abc123"
- **THEN** o campo Senha mostra que a senha precisa de pelo menos 8 caracteres e nada é enviado

#### Scenario: Confirmação diferente
- **WHEN** a senha e a confirmação são diferentes
- **THEN** o campo de confirmação mostra que as senhas não conferem e nada é enviado

### Requirement: Confirmação de e-mail
No modo real, a conta SHALL ficar inativa até o e-mail ser confirmado pelo link enviado. Quem tentar entrar antes disso com a senha certa SHALL ver que falta confirmar e poder pedir um novo link.

#### Scenario: Entrar sem confirmar
- **WHEN** a pessoa cadastrou "Patas do Sul", não abriu o link e tenta entrar com a senha certa
- **THEN** a tela diz que falta confirmar o e-mail, oferece "Reenviar link" e o painel não abre

#### Scenario: Link vencido
- **WHEN** a pessoa abre um link de confirmação vencido ou já usado
- **THEN** a tela diz que o link não vale mais e oferece pedir outro

### Requirement: Recuperar senha
No modo real, a tela Entrar SHALL ter "Esqueci a senha", que pede o e-mail e envia um link para criar uma senha nova. A resposta SHALL ser a mesma exista ou não uma conta com aquele e-mail.

#### Scenario: Pedir link
- **WHEN** a pessoa pede a recuperação para qualquer e-mail
- **THEN** a tela diz que, se houver uma conta com aquele e-mail, um link foi enviado

#### Scenario: Criar senha nova
- **WHEN** a pessoa abre o link de recuperação e grava uma senha nova válida
- **THEN** a senha antiga deixa de funcionar e o painel abre

### Requirement: Muitas tentativas de entrar
No modo real, depois de muitas tentativas seguidas de entrar ou de pedir links, novas tentativas SHALL ser recusadas por um tempo com uma mensagem que diz para esperar, sem dizer se o e-mail existe.

#### Scenario: Tentativas em sequência
- **WHEN** alguém erra a senha muitas vezes seguidas
- **THEN** a tela pede para esperar alguns minutos antes de tentar de novo

### Requirement: Sessão que expira
No modo real, a sessão SHALL continuar válida ao recarregar a página e SHALL ser renovada enquanto a pessoa usa o painel. Quando a sessão não puder mais ser renovada, a próxima ação no painel SHALL levar para Entrar.

#### Scenario: Recarregar com sessão
- **WHEN** a organização recarrega `/painel/animais`
- **THEN** continua no painel, sem precisar entrar de novo

#### Scenario: Sessão encerrada em outro lugar
- **WHEN** a sessão da organização foi encerrada (por exemplo, por troca de senha) e ela tenta salvar algo no painel
- **THEN** nada é salvo e ela é levada para Entrar
