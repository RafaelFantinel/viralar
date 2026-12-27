## MODIFIED Requirements

### Requirement: Envio de interesse sem conta
Um visitante SHALL poder enviar interesse por um animal Disponível em Vitrine pública depois de uma verificação contra robôs, conferida pelo servidor. Sem verificação válida, ou se ela não puder ser conferida, o envio MUST ser recusado e nada MUST ser gravado. O banco MUST NOT aceitar o envio direto de visitantes nem de contas. O envio MUST ser recusado com "Este animal não está mais disponível para adoção." para qualquer outro animal, e quem enviou MUST NOT conseguir ler de volta a solicitação nem as de outras pessoas.

#### Scenario: Interesse aceito
- **WHEN** um visitante envia interesse válido por Tonha, que está na vitrine
- **THEN** a solicitação aparece em Interessados da ONG Focinho Livre, com uma notificação, e em nenhuma outra organização

#### Scenario: Animal fora da vitrine
- **WHEN** um visitante envia interesse por Tigre (Rede)
- **THEN** o envio é recusado e nenhuma solicitação é criada

#### Scenario: Interesse repetido
- **WHEN** o mesmo e-mail envia interesse de novo pelo mesmo animal com uma solicitação ainda aberta
- **THEN** o envio é recusado com "Você já enviou interesse por…"

#### Scenario: Verificação recusada
- **WHEN** um pedido chega com uma verificação vazia, vencida ou inventada
- **THEN** o envio é recusado com "Não conseguimos confirmar que você é uma pessoa. Tente de novo." e nenhuma solicitação é criada

#### Scenario: Pedido direto ao banco
- **WHEN** um robô chama a função de envio do banco com a chave pública
- **THEN** o pedido é recusado e nenhuma solicitação é criada

### Requirement: Configuração do servidor obrigatória
O app SHALL usar sempre o servidor de dados. Sem o endereço e a chave pública do servidor configurados, o build de produção MUST falhar com uma mensagem que diz quais configurações faltam, e o app em desenvolvimento MUST mostrar o mesmo erro. Quando o servidor de dados não é o local, a chave pública da verificação contra robôs também MUST estar configurada. Em nenhum caso o app MUST abrir com dados fictícios guardados no navegador.

#### Scenario: Build sem configuração
- **WHEN** alguém gera o build de produção sem o endereço e a chave pública do servidor
- **THEN** o build para antes de compilar e a mensagem diz quais das duas configurações faltam

#### Scenario: Build com configuração
- **WHEN** alguém gera o build de produção com as duas configurações
- **THEN** o build termina sem esse erro

#### Scenario: Desenvolvimento sem configuração
- **WHEN** o app roda em desenvolvimento sem as configurações e alguém abre a vitrine
- **THEN** aparece o erro dizendo o que configurar, e nenhuma organização ou animal fictício é mostrado

#### Scenario: Projeto hospedado sem a verificação contra robôs
- **WHEN** alguém gera o build de produção para um servidor hospedado sem a chave pública da verificação
- **THEN** o build para antes de compilar e a mensagem diz o nome da configuração que falta
