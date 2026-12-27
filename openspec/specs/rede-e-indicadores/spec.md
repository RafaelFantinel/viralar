# rede-e-indicadores Specification

## Purpose

Mostrar a cada organização o que as parceiras escolheram compartilhar, avisá-la do que chegou, cruzar seus animais com os seus interessados e exibir números agregados da rede sem expor dados pessoais.

## Requirements

### Requirement: Tela Rede mostra só o que foi compartilhado
A tela Rede SHALL mostrar a vitrine integrada por organização e os animais de outras organizações com compartilhamento Rede ou Vitrine, não adotados, com filtro por organização e por compartilhamento. Os animais só da rede SHALL vir primeiro.

#### Scenario: Isolamento entre organizações
- **WHEN** Dora Meireles abre Rede
- **THEN** vê Tigre (Rede) e os animais na vitrine das parceiras, mas não Zeca (Privado), nem interessados, lares ou adoções de outras organizações

### Requirement: Oferecer ajuda a um animal de parceiro
Num animal de parceiro, a organização SHALL poder escolher como ajudar e escrever uma mensagem; a organização dona SHALL receber uma notificação com o nome de quem ofereceu.

#### Scenario: Oferta de lar temporário
- **WHEN** Caio Brandão oferece lar temporário para Tigre
- **THEN** a ONG Focinho Livre recebe a notificação "Caio Brandão ofereceu lar temporário para Tigre" com a mensagem

#### Scenario: Animal deixou de ser compartilhado
- **WHEN** o animal virou Privado antes do envio
- **THEN** a oferta é recusada com "Este animal não está mais compartilhado com a rede."

### Requirement: Notificações da organização
A tela Notificações SHALL listar só as notificações da organização, da mais recente para a mais antiga, marcando as não lidas. Abrir uma SHALL marcá-la como lida e levar ao registro ligado; "Marcar todas como lidas" SHALL zerar o contador.

#### Scenario: Notificação de interesse
- **WHEN** a organização abre a notificação "Ana quer adotar Tonha"
- **THEN** a notificação fica lida e abre a ficha da solicitação de Ana

#### Scenario: Contador no menu
- **WHEN** há notificações não lidas
- **THEN** o menu e o sino mostram a quantidade, com texto para leitor de tela

### Requirement: Compatibilidade cruzada
A tela Compatibilidade SHALL cruzar os animais disponíveis da organização com todos os interessados abertos dela que procuram a mesma espécie (ou qualquer espécie), ordenados por nota e com os critérios explicados. Quem pediu outro animal MUST aparecer só se aceitou ser considerado para mais de um.

#### Scenario: Nada para cruzar
- **WHEN** a organização não tem animal disponível ou interessado aberto
- **THEN** a tela mostra "Ainda não há o que cruzar"

#### Scenario: Isolamento entre organizações
- **WHEN** a ONG Focinho Livre abre Compatibilidade
- **THEN** só aparecem interessados da ONG Focinho Livre

### Requirement: Indicadores só com números agregados
A tela Indicadores SHALL mostrar adoções da rede nos últimos 6 meses por organização, média de dias até a adoção, animais na vitrine e os que esperam há mais de 90 dias, o funil da rede e o funil da própria organização. MUST NOT exibir nomes ou contatos de interessados.

#### Scenario: Adoção do mês entra no gráfico
- **WHEN** a organização registra uma adoção hoje
- **THEN** a coluna do mês atual soma mais uma adoção na cor da organização

#### Scenario: Gráfico acessível
- **WHEN** a pessoa usa leitor de tela ou abre "Ver como tabela"
- **THEN** cada mês tem descrição textual com o total e os valores por organização

### Requirement: Ajustes da organização
Ajustes SHALL permitir editar nome na vitrine, responsável, cidade, WhatsApp, sobre, compartilhamento padrão para novos cadastros e canais de notificação. E-mail SHALL ligar e desligar os avisos por e-mail. WhatsApp SHALL ser só guardado, com o aviso de que ainda não envia nada.

#### Scenario: Mudar o padrão não altera os atuais
- **WHEN** a organização muda o compartilhamento padrão para Privado
- **THEN** os animais já cadastrados mantêm o compartilhamento que tinham, e o próximo cadastro vem com Privado
