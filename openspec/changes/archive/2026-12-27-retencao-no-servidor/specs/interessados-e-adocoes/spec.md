## MODIFIED Requirements

### Requirement: Excluir dados do interessado
A ficha SHALL permitir excluir os dados da pessoa, com confirmação, e retirar a opção de ser considerada para outros animais. A exclusão MUST ser recusada com adoção em vigor. Solicitações encerradas com prazo de guarda vencido SHALL ser apagadas pelo servidor, sem ação da organização.

#### Scenario: Excluir interessado
- **WHEN** a organização exclui os dados de Renata Campos
- **THEN** a solicitação e a notificação somem e o nome não fica em nenhum registro

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles tenta excluir uma solicitação da ONG Focinho Livre
- **THEN** a operação é recusada e nada muda
