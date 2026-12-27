# acessibilidade-dos-dialogos Specification

## Purpose
Para onde vai o foco do teclado quando um diálogo fecha.

## Requirements

### Requirement: Foco ao fechar um diálogo
Ao fechar um diálogo, por qualquer caminho, o foco SHALL voltar ao controle que o abriu. Se esse controle não existir mais, o foco SHALL ir para o conteúdo principal da página.

#### Scenario: Fechar com Escape
- **WHEN** a pessoa abre "Apagar meus dados" pelo teclado e aperta Escape
- **THEN** o foco volta ao botão "Apagar meus dados"

#### Scenario: Controle que sumiu
- **WHEN** a confirmação exclui o item que tinha o botão
- **THEN** o foco vai para o conteúdo principal
