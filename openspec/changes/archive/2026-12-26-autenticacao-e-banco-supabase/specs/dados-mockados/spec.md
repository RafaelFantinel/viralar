# Spec Delta

## MODIFIED Requirements

### Requirement: Dados fictícios iniciais
No modo demonstração, o app SHALL começar com as 3 organizações, os lares, os animais, as solicitações, as movimentações e o histórico de adoções do protótipo aprovado, com datas relativas ao dia em que os dados são criados. No modo real em produção, nenhum dado fictício MUST ser criado.

#### Scenario: Primeira visita
- **WHEN** um navegador sem dados salvos abre o app no modo demonstração
- **THEN** os dados iniciais são criados e a vitrine mostra 35 animais

#### Scenario: Produção começa vazia
- **WHEN** o app abre pela primeira vez no modo real em produção
- **THEN** a vitrine não mostra nenhum animal fictício e não existe nenhuma das 3 organizações de demonstração

### Requirement: Persistência por navegador
No modo demonstração, tudo o que for feito SHALL ficar salvo no próprio navegador e sobreviver a recarregar a página. Cada navegador tem a sua demonstração, independente das outras.

#### Scenario: Recarregar
- **WHEN** no modo demonstração a organização muda o status de um animal e recarrega a página
- **THEN** o status novo continua lá

#### Scenario: Dados salvos ilegíveis
- **WHEN** no modo demonstração o que está salvo no navegador não pode ser lido
- **THEN** a demonstração volta aos dados iniciais e registra um aviso no console, sem quebrar a tela

## ADDED Requirements

### Requirement: Escolha do modo
O modo (demonstração ou real) SHALL ser escolhido pela configuração do ambiente em que o app roda, e não por quem usa o app. Sem configuração do servidor de dados, o app SHALL rodar no modo demonstração.

#### Scenario: Sem configuração
- **WHEN** o app roda sem o endereço e a chave pública do servidor de dados configurados
- **THEN** abre no modo demonstração, com as contas de demonstração em Entrar

#### Scenario: Visitante não troca o modo
- **WHEN** um visitante do modo real muda parâmetros do endereço ou dados do navegador
- **THEN** o app continua no modo real

### Requirement: Mesmo comportamento nos dois modos
As regras de negócio, as mensagens de erro e o isolamento entre organizações SHALL ser os mesmos nos modos demonstração e real. As únicas diferenças permitidas SHALL ser as de conta (senha, confirmação de e-mail, recuperação, contas de demonstração e Recomeçar) e onde os dados ficam guardados.

#### Scenario: Mesma recusa nos dois modos
- **WHEN** a conta de Dora Meireles pede para mudar o status de Tonha, uma vez em cada modo
- **THEN** os dois modos recusam com "Este registro não existe no seu ambiente."

#### Scenario: Mesmo cálculo de indicadores
- **WHEN** os dois modos têm os mesmos dados fictícios iniciais
- **THEN** Indicadores mostra os mesmos números nos dois
