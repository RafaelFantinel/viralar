## ADDED Requirements

### Requirement: Excluir a conta da organização
Ajustes SHALL permitir excluir a conta, com confirmação e a senha atual. A exclusão SHALL apagar a conta, a organização, os animais e suas fotos, lares, interessados, adoções, movimentações e notificações, e os avisos que ela gerou em outras organizações. Depois dela, a pessoa SHALL sair do painel. Se uma etapa falhar, a pessoa SHALL poder repetir a exclusão até concluir.

#### Scenario: Conta excluída
- **WHEN** a ONG Focinho Livre confirma a exclusão com a senha certa
- **THEN** sai do painel, não consegue mais entrar, e a vitrine, a rede e os indicadores não mostram mais nada dela

#### Scenario: Senha errada
- **WHEN** a organização confirma a exclusão com a senha errada
- **THEN** vê "Senha incorreta. Nada foi excluído." e nada muda

#### Scenario: Isolamento entre organizações
- **WHEN** a ONG Focinho Livre exclui a conta
- **THEN** animais, fotos, lares, interessados e adoções de Dora Meireles continuam iguais

#### Scenario: Pedido sem sessão ou pela API do banco
- **WHEN** um visitante ou outra conta tenta excluir a ONG Focinho Livre chamando o servidor direto
- **THEN** o pedido é recusado e nada muda
