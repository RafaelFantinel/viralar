# dados-mockados Specification

## Purpose

Fornecer às telas os dados fictícios da demonstração por um contrato que poderá ser atendido por um backend real depois, aplicando já nessa camada o isolamento entre organizações e a integridade das operações.

## Requirements

### Requirement: Dados fictícios iniciais
A demonstração SHALL começar com as 3 organizações, os lares, os animais, as solicitações, as movimentações e o histórico de adoções do protótipo aprovado, com datas relativas ao dia em que os dados são criados.

#### Scenario: Primeira visita
- **WHEN** um navegador sem dados salvos abre o app
- **THEN** os dados iniciais são criados e a vitrine mostra 35 animais

### Requirement: Persistência por navegador
Tudo o que for feito na demonstração SHALL ficar salvo no próprio navegador e sobreviver a recarregar a página. Cada navegador tem a sua demonstração, independente das outras.

#### Scenario: Recarregar
- **WHEN** a organização muda o status de um animal e recarrega a página
- **THEN** o status novo continua lá

#### Scenario: Dados salvos ilegíveis
- **WHEN** o que está salvo no navegador não pode ser lido
- **THEN** a demonstração volta aos dados iniciais e registra um aviso no console, sem quebrar a tela

### Requirement: Isolamento entre organizações aplicado na camada de dados
Toda leitura de gestão MUST devolver só registros da organização da sessão, e toda alteração MUST recusar registros de outra organização com "Este registro não existe no seu ambiente.", independentemente do que a tela pedir.

#### Scenario: Alterar animal de outra organização
- **WHEN** a sessão é de Dora Meireles e se pede para mudar o status de Tonha (ONG Focinho Livre)
- **THEN** a operação é recusada e Tonha não muda

#### Scenario: Registrar adoção de solicitação de outra organização
- **WHEN** a sessão é de Dora Meireles e se pede para registrar a adoção de uma solicitação da ONG Focinho Livre
- **THEN** a operação é recusada e nada muda

#### Scenario: Sem sessão
- **WHEN** se pede uma operação de gestão sem organização na sessão
- **THEN** a operação é recusada com "Entre na sua conta para continuar."

### Requirement: Visibilidade por compartilhamento
Para o público, só animais Disponíveis em Vitrine SHALL ser visíveis. Para uma organização logada, SHALL ser visíveis os próprios animais e os de outras com Rede ou Vitrine, exceto adotados; Privados de outra organização MUST NOT ser visíveis.

#### Scenario: Animal da rede para o público
- **WHEN** o público pede Tigre (Rede)
- **THEN** não recebe o animal

### Requirement: Contato das organizações e lares fora das leituras públicas
As leituras públicas e as da rede MUST NOT devolver e-mail, WhatsApp, responsável ou preferências de outras organizações, nem em que lar um animal está.

#### Scenario: Parceira lê a rede
- **WHEN** Dora Meireles lê organizações, indicadores ou um animal da ONG Focinho Livre
- **THEN** recebe só nome, tipo, cidade, UF, cor e apresentação da ONG

### Requirement: Alterações atômicas
Uma operação que falhar no meio MUST deixar os dados como estavam antes dela.

#### Scenario: Armazenamento cheio
- **WHEN** não há espaço no navegador para gravar uma alteração
- **THEN** a operação é recusada com "Não há espaço para salvar neste navegador…" e os dados anteriores continuam íntegros

### Requirement: Contrato assíncrono e erros de uso
Todas as consultas e operações SHALL ser assíncronas, para que um backend real possa substituí-las sem mudar as telas. Erros de regra SHALL chegar à tela como mensagem para o usuário; erros inesperados SHALL mostrar uma mensagem genérica, sem detalhe interno, e ser registrados no console.

#### Scenario: Erro inesperado
- **WHEN** uma operação falha por um motivo que não é regra de negócio
- **THEN** a tela mostra uma mensagem genérica de falha e o detalhe só vai para o console

### Requirement: Regras de compatibilidade preservadas
O cálculo de compatibilidade SHALL dar os mesmos resultados do protótipo aprovado: média ponderada dos critérios que se aplicam, nota limitada a 35 quando há impedimento de convivência, e faixas Alta (80+), Média (60+) e Baixa. Os pesos continuam provisórios.

#### Scenario: Tudo combina
- **WHEN** todos os critérios aplicáveis têm nota máxima
- **THEN** a compatibilidade é 100

#### Scenario: Impedimento
- **WHEN** a casa tem crianças e o animal não convive com crianças
- **THEN** a compatibilidade é no máximo 35
