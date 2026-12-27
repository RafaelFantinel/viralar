## ADDED Requirements

### Requirement: Cálculo de compatibilidade
A nota de compatibilidade SHALL ser a média ponderada dos critérios que se aplicam ao par, limitada a 35 quando há impedimento de convivência, e SHALL cair numa faixa: Alta (80 ou mais), Média (60 ou mais) ou Baixa. Os pesos continuam provisórios, e a nota MUST ser a mesma na ficha do interessado e na tela Compatibilidade.

#### Scenario: Tudo combina
- **WHEN** todos os critérios aplicáveis têm nota máxima
- **THEN** a compatibilidade é 100, na faixa Alta

#### Scenario: Impedimento
- **WHEN** a casa tem crianças e o animal não convive com crianças
- **THEN** a compatibilidade é no máximo 35, na faixa Baixa

#### Scenario: Isolamento entre organizações
- **WHEN** a ONG Focinho Livre vê a compatibilidade de um interessado dela
- **THEN** o cálculo usa só o perfil desse interessado e o animal pedido, e nenhum interessado de outra organização entra na tela
