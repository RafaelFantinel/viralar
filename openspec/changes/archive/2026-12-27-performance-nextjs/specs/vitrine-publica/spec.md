## ADDED Requirements

### Requirement: Conteúdo público no HTML inicial
A vitrine e o perfil de um animal SHALL chegar prontos no HTML, com nome, foto e organização, e o perfil com o próprio título. Depois de abrir, a tela SHALL conferir com o banco e mostrar a situação atual. Se essa conferência falhar, o conteúdo recebido SHALL continuar na tela.

#### Scenario: Perfil aberto por link
- **WHEN** alguém abre o endereço de Tonha
- **THEN** o HTML já traz o nome, a foto e o título "Tonha para adoção"

#### Scenario: Endereço com filtros
- **WHEN** alguém abre a vitrine com filtro de gatos no endereço
- **THEN** a tela mostra só os gatos depois de carregar

#### Scenario: Animal que acabou de sair
- **WHEN** o HTML recebido ainda mostra um animal que já foi reservado
- **THEN** a tela o troca por "Este animal não está mais na vitrine"
