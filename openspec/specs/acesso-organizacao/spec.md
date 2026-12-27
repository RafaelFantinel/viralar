# acesso-organizacao Specification

## Purpose

Permitir que uma organização entre no seu próprio ambiente, crie um ambiente novo e saia dele, garantindo que as telas do painel só abram para quem está com uma sessão de organização.

## Requirements

### Requirement: Entrar com e-mail
A tela Entrar SHALL aceitar o e-mail de uma organização existente, sem diferenciar maiúsculas. A senha MUST ser conferida, e e-mail ou senha errados SHALL receber a mesma mensagem, sem dizer qual dos dois falhou. A tela MUST NOT listar organizações nem permitir entrar sem senha.

#### Scenario: E-mail desconhecido
- **WHEN** a pessoa informa um e-mail que não pertence a nenhuma organização
- **THEN** a tela mostra "Não foi possível entrar…", sem dizer se o e-mail existe, e continua em Entrar

#### Scenario: Senha errada
- **WHEN** a pessoa informa o e-mail certo e a senha errada
- **THEN** a tela mostra a mesma mensagem "Não foi possível entrar…" e continua em Entrar

#### Scenario: E-mail e senha certos
- **WHEN** a pessoa informa o e-mail e a senha da ONG Focinho Livre
- **THEN** o painel abre no Início da ONG Focinho Livre

#### Scenario: Aviso da demonstração
- **WHEN** alguém abre Entrar
- **THEN** a tela mostra só o formulário de e-mail e senha, sem nenhuma organização listada e sem o antigo aviso de que a senha não é conferida

### Requirement: Criar ambiente de organização
A tela Criar ambiente SHALL pedir tipo (ONG ou protetor), nome, responsável, cidade, UF de duas letras, WhatsApp, e-mail, senha e compartilhamento padrão; a organização nova SHALL começar vazia, com cor atribuída. O painel SHALL abrir só depois que o e-mail for confirmado.

#### Scenario: Ambiente novo
- **WHEN** a pessoa cria o ambiente "Patas do Sul" com dados válidos e confirma o e-mail pelo link recebido
- **THEN** o painel abre em "Boas-vindas, Patas do Sul" com os primeiros passos e nenhum animal

#### Scenario: Aguardando confirmação
- **WHEN** a pessoa envia o cadastro com dados válidos
- **THEN** a tela diz que enviou um link de confirmação para o e-mail informado, e o painel ainda não abre

#### Scenario: E-mail já usado
- **WHEN** o e-mail informado já pertence a uma organização
- **THEN** a tela mostra a mesma mensagem de link enviado de um cadastro novo, nenhuma organização é criada e a conta existente não muda

#### Scenario: Isolamento entre organizações
- **WHEN** a nova organização abre Animais, Lares, Interessados ou Adoções
- **THEN** nenhum registro das outras organizações aparece

### Requirement: Painel exige sessão de organização
Toda rota do painel MUST redirecionar para Entrar quando não houver organização na sessão. O redirecionamento SHALL acontecer no servidor, antes de qualquer conteúdo do painel ser enviado ao navegador.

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

### Requirement: Senha da conta
A senha SHALL ter pelo menos 8 caracteres, e o cadastro SHALL pedir que ela seja digitada duas vezes iguais. A senha MUST NOT ser guardada nem registrada pelo app.

#### Scenario: Senha curta
- **WHEN** a pessoa tenta criar o ambiente com a senha "abc123"
- **THEN** o campo Senha mostra que a senha precisa de pelo menos 8 caracteres e nada é enviado

#### Scenario: Confirmação diferente
- **WHEN** a senha e a confirmação são diferentes
- **THEN** o campo de confirmação mostra que as senhas não conferem e nada é enviado

### Requirement: Confirmação de e-mail
A conta SHALL ficar inativa até o e-mail ser confirmado pelo link enviado. Quem tentar entrar antes disso com a senha certa SHALL ver que falta confirmar e poder pedir um novo link.

#### Scenario: Entrar sem confirmar
- **WHEN** a pessoa cadastrou "Patas do Sul", não abriu o link e tenta entrar com a senha certa
- **THEN** a tela diz que falta confirmar o e-mail, oferece "Reenviar link" e o painel não abre

#### Scenario: Link vencido
- **WHEN** a pessoa abre um link de confirmação vencido ou já usado
- **THEN** a tela diz que o link não vale mais e oferece pedir outro

### Requirement: Recuperar senha
A tela Entrar SHALL ter "Esqueci a senha", que pede o e-mail e envia um link para criar uma senha nova. A resposta SHALL ser a mesma exista ou não uma conta com aquele e-mail.

#### Scenario: Pedir link
- **WHEN** a pessoa pede a recuperação para qualquer e-mail
- **THEN** a tela diz que, se houver uma conta com aquele e-mail, um link foi enviado

#### Scenario: Criar senha nova
- **WHEN** a pessoa abre o link de recuperação e grava uma senha nova válida
- **THEN** a senha antiga deixa de funcionar e o painel abre

### Requirement: Muitas tentativas de entrar
Depois de muitas tentativas seguidas de entrar ou de pedir links, novas tentativas SHALL ser recusadas por um tempo com uma mensagem que diz para esperar, sem dizer se o e-mail existe.

#### Scenario: Tentativas em sequência
- **WHEN** alguém erra a senha muitas vezes seguidas
- **THEN** a tela pede para esperar alguns minutos antes de tentar de novo

### Requirement: Sessão que expira
A sessão SHALL continuar válida ao recarregar a página e SHALL ser renovada enquanto a pessoa usa o painel. Quando a sessão não puder mais ser renovada, a próxima ação no painel SHALL levar para Entrar.

#### Scenario: Recarregar com sessão
- **WHEN** a organização recarrega `/painel/animais`
- **THEN** continua no painel, sem precisar entrar de novo

#### Scenario: Sessão encerrada em outro lugar
- **WHEN** a sessão da organização foi encerrada (por exemplo, por troca de senha) e ela tenta salvar algo no painel
- **THEN** nada é salvo e ela é levada para Entrar

### Requirement: Excluir a conta da organização
Ajustes SHALL permitir excluir a conta, com confirmação e a senha atual. A exclusão SHALL apagar a conta, a organização, os animais e suas fotos, lares, interessados, adoções, movimentações e notificações, e os avisos que ela gerou em outras organizações. Depois dela, a pessoa SHALL sair do painel. Se uma etapa falhar, a pessoa SHALL poder repetir a exclusão até concluir.

#### Scenario: Conta excluída
- **WHEN** a ONG Focinho Livre confirma a exclusão com a senha certa
- **THEN** sai do painel, não consegue mais entrar, e a vitrine, a rede e os indicadores não mostram mais nada dela

#### Scenario: Senha errada
- **WHEN** a organização confirma a exclusão com a senha errada
- **THEN** vê "Senha incorreta. Nada foi excluído." e nada muda

#### Scenario: Isolamento entre organizações
- **WHEN** a ONG Focinho Livre exclui a conta
- **THEN** animais, fotos, lares, interessados e adoções de Dora Meireles continuam iguais

#### Scenario: Pedido sem sessão ou pela API do banco
- **WHEN** um visitante ou outra conta tenta excluir a ONG Focinho Livre chamando o servidor direto
- **THEN** o pedido é recusado e nada muda

### Requirement: Mostrar e ocultar a senha
Todo campo de senha SHALL começar oculto e ter um botão, com nome acessível, que mostra ou oculta o texto sem apagá-lo e sem enviar o formulário. Ao sair da página e voltar, a senha SHALL estar oculta de novo.

#### Scenario: Conferir o que foi digitado
- **WHEN** a pessoa digita a senha em Entrar e aciona "Mostrar senha"
- **THEN** o texto aparece e o botão passa a se chamar "Ocultar senha"

#### Scenario: Voltar à página
- **WHEN** a pessoa sai de Entrar com a senha à mostra e volta
- **THEN** o campo está oculto
