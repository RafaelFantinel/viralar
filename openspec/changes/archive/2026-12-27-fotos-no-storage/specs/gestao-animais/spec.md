## MODIFIED Requirements

### Requirement: Excluir animal
A organização SHALL poder excluir um animal próprio, com confirmação; a exclusão SHALL remover também solicitações, movimentações, adoções, notificações e os arquivos das fotos ligados a ele.

#### Scenario: Excluir com interessados
- **WHEN** a organização exclui um animal que tem solicitações
- **THEN** o animal, as solicitações e as notificações dele somem do painel

#### Scenario: Excluir com fotos
- **WHEN** a organização exclui um animal que tem fotos
- **THEN** os arquivos das fotos dele não existem mais no servidor
