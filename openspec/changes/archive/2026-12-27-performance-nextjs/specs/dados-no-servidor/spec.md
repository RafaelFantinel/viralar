## ADDED Requirements

### Requirement: Páginas públicas guardadas no servidor
O servidor SHALL guardar para todos os visitantes só o que um visitante sem conta pode ver. Dado de gestão, contato, interessado ou animal fora da vitrine MUST NOT entrar no que é guardado. Mudança que ponha, tire ou altere um animal da vitrine, dado público de uma organização ou a exclusão dela SHALL renovar as páginas públicas em seguida. Falha na renovação MUST NOT desfazer a mudança, e o conteúdo guardado MUST vencer sozinho.

#### Scenario: Animal reservado
- **WHEN** a ONG Focinho Livre muda Tonha para Reservado
- **THEN** a visita seguinte recebe a vitrine e o perfil sem Tonha

#### Scenario: Isolamento
- **WHEN** Dora Meireles está com a conta aberta e outra pessoa visita a vitrine
- **THEN** o conteúdo guardado não traz nada privado, da rede ou de contato de nenhuma organização

#### Scenario: Interesse em animal que saiu
- **WHEN** alguém envia interesse a partir de uma página guardada antes de o animal ser reservado
- **THEN** o banco recusa com "Este animal não está mais disponível para adoção."
