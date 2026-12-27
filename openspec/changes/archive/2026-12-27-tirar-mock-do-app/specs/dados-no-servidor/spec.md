## ADDED Requirements

### Requirement: Configuração do servidor obrigatória
O app SHALL usar sempre o servidor de dados. Sem o endereço e a chave pública do servidor configurados, o build de produção MUST falhar com uma mensagem que diz quais configurações faltam, e o app em desenvolvimento MUST mostrar o mesmo erro. Em nenhum caso o app MUST abrir com dados fictícios guardados no navegador.

#### Scenario: Build sem configuração
- **WHEN** alguém gera o build de produção sem o endereço e a chave pública do servidor
- **THEN** o build para antes de compilar e a mensagem diz quais das duas configurações faltam

#### Scenario: Build com configuração
- **WHEN** alguém gera o build de produção com as duas configurações
- **THEN** o build termina sem esse erro

#### Scenario: Desenvolvimento sem configuração
- **WHEN** o app roda em desenvolvimento sem as configurações e alguém abre a vitrine
- **THEN** aparece o erro dizendo o que configurar, e nenhuma organização ou animal fictício é mostrado

### Requirement: Rede fictícia antiga sai do navegador
Na primeira carga, o app SHALL apagar do navegador a rede fictícia que a demonstração tinha guardado. Favoritos e respostas de "Encontrar meu par" MUST continuar como estavam, e nenhum dado do servidor MUST mudar.

#### Scenario: Navegador com a demonstração antiga
- **WHEN** um navegador que guardou a demonstração e dois favoritos abre o app
- **THEN** a demonstração guardada some e os dois favoritos continuam marcados

#### Scenario: Isolamento entre organizações
- **WHEN** a rede fictícia guardada no navegador traz animais e solicitações com os identificadores de animais da ONG Focinho Livre e de Dora Meireles
- **THEN** depois da limpeza os animais, solicitações e lares das duas no servidor continuam iguais, e nenhuma vê dados da outra

## MODIFIED Requirements

### Requirement: Dados compartilhados entre navegadores
Tudo o que uma organização grava SHALL ficar no servidor e aparecer em qualquer navegador em que ela entrar. O que vai para a vitrine SHALL aparecer para qualquer visitante, em qualquer navegador.

#### Scenario: Outro navegador
- **WHEN** a organização cadastra um animal com Vitrine pública e Disponível num computador
- **THEN** um visitante em outro computador vê esse animal na vitrine

#### Scenario: Entrar de outro aparelho
- **WHEN** a organização muda o status de um animal no computador e depois entra pelo celular
- **THEN** o celular mostra o status novo
