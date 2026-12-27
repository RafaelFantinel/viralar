# interessados-e-adocoes Specification

## Purpose

Permitir que a organização dona do animal analise cada solicitação de interesse, com a compatibilidade explicada como apoio, e decida: registrar a adoção ou encerrar a solicitação.

## Requirements

### Requirement: Quadro de interessados por etapa
A tela Interessados SHALL mostrar as solicitações da organização em colunas Novas, Em análise, Visita marcada, Adoção registrada e Encerradas, com filtro por animal. O cartão SHALL mudar de etapa arrastando ou pelo seletor.

#### Scenario: Mover pelo seletor
- **WHEN** a organização muda uma solicitação Nova para Em análise no seletor do cartão
- **THEN** o cartão passa para a coluna Em análise

#### Scenario: Mover arrastando
- **WHEN** a organização arrasta um cartão aberto para Visita marcada
- **THEN** a solicitação passa para Visita marcada

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles abre Interessados
- **THEN** só aparecem solicitações de animais de Dora Meireles

### Requirement: Concluir exige registro ou encerramento
Levar uma solicitação para Adoção registrada SHALL abrir o registro de adoção, e levar para Encerradas SHALL abrir o encerramento com motivo. Nenhum dos dois MUST acontecer sem confirmação.

#### Scenario: Arrastar para Encerradas
- **WHEN** a organização arrasta um cartão para Encerradas
- **THEN** abre o diálogo de motivo e o cartão só muda se a organização confirmar

### Requirement: Ficha do interessado
A ficha SHALL mostrar a trilha da etapa, a compatibilidade com o animal pedido (nota, critérios e impedimentos), as respostas do formulário, anotações da equipe que só a organização lê, a decisão e o contato.

#### Scenario: Impedimento de convivência
- **WHEN** a casa tem crianças e o animal não convive com crianças
- **THEN** a ficha avisa o impedimento e a nota aparece limitada a 35

#### Scenario: Solicitação de outra organização
- **WHEN** Caio Brandão abre o endereço da ficha de uma solicitação da ONG Focinho Livre
- **THEN** a tela mostra que o registro não foi encontrado

### Requirement: Compatibilidade apoia, não decide
A nota de compatibilidade SHALL ser só informativa: nenhuma etapa MUST mudar sozinha por causa dela, e toda decisão parte de uma ação da organização.

#### Scenario: Nota alta não aprova
- **WHEN** chega uma solicitação com compatibilidade de 100%
- **THEN** ela fica em Novas até a organização agir

### Requirement: Registrar adoção
O registro SHALL pedir data (até hoje), observações opcionais e a confirmação do termo assinado. Ao registrar, o animal SHALL virar Adotado e sair da vitrine, e as outras solicitações abertas dele SHALL ser encerradas com "Animal adotado por outra pessoa".

#### Scenario: Adoção com outras solicitações
- **WHEN** a organização registra a adoção de Tonha para Ana e havia mais uma solicitação aberta para Tonha
- **THEN** Tonha sai da vitrine, a outra solicitação vai para Encerradas com o motivo, e a adoção aparece em Adoções

#### Scenario: Animal já adotado
- **WHEN** a organização tenta registrar uma segunda adoção para o mesmo animal
- **THEN** o registro é recusado com "{nome} já foi adotado."

### Requirement: Encerrar e reabrir solicitação
Encerrar SHALL exigir um motivo e manter o animal disponível. Uma solicitação encerrada SHALL poder voltar para Em análise enquanto o animal não estiver adotado.

#### Scenario: Encerrar
- **WHEN** a organização encerra a solicitação com "Interessado desistiu"
- **THEN** a solicitação vai para Encerradas e o animal continua na vitrine

### Requirement: Lista de adoções e devolução
A tela Adoções SHALL listar as adoções da organização com animal, adotante, data, dias até a adoção e observações. Registrar devolução SHALL, com confirmação, voltar o animal como Indisponível e gerar movimentação.

#### Scenario: Devolução
- **WHEN** a organização registra a devolução de um animal adotado
- **THEN** o animal volta ao cadastro como Indisponível, fora da vitrine, e o histórico mostra "Devolvido por {adotante}"

### Requirement: Excluir dados do interessado
A ficha SHALL permitir excluir os dados da pessoa, com confirmação, e retirar a opção de ser considerada para outros animais. A exclusão MUST ser recusada com adoção em vigor. Solicitações encerradas há mais de 180 dias e sem adoção ligada SHALL ser apagadas ao abrir o app. O prazo é provisório.

#### Scenario: Excluir interessado
- **WHEN** a organização exclui os dados de Renata Campos
- **THEN** a solicitação e a notificação somem e o nome não fica em nenhum registro

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles tenta excluir uma solicitação da ONG Focinho Livre
- **THEN** a operação é recusada e nada muda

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
