## REMOVED Requirements

### Requirement: Dados fictícios iniciais
**Reason**: O app não tem mais modo demonstração; os dados fictícios só existem no seed do banco local e da homologação.
**Migration**: A contagem inicial da vitrine passa a ser verificada contra o seed, em `vitrine-publica`. O dublê de teste em `tests/apoio/mock/` continua criando os mesmos dados para os testes.

### Requirement: Persistência por navegador
**Reason**: Os dados da rede ficam só no servidor.
**Migration**: Ver "Dados compartilhados entre navegadores" em `dados-no-servidor`. A rede fictícia já salva no navegador é apagada ("Rede fictícia antiga sai do navegador", em `dados-no-servidor`).

### Requirement: Isolamento entre organizações aplicado na camada de dados
**Reason**: Duplicava a regra aplicada pelo servidor.
**Migration**: Ver "Isolamento entre organizações aplicado pelo servidor" e "Sem conta, nada de gestão" em `dados-no-servidor`.

### Requirement: Visibilidade por compartilhamento
**Reason**: Duplicava a regra aplicada pelo servidor.
**Migration**: Ver "Leitura pública limitada à vitrine" e "Visibilidade entre organizações da rede" em `dados-no-servidor`.

### Requirement: Contato das organizações e lares fora das leituras públicas
**Reason**: Duplicava a regra aplicada pelo servidor.
**Migration**: Ver "Leitura pública limitada à vitrine" e "Visibilidade entre organizações da rede" em `dados-no-servidor`.

### Requirement: Alterações atômicas
**Reason**: Nada mais é gravado no navegador, então não há armazenamento cheio.
**Migration**: Ver "Operações atômicas no servidor" em `dados-no-servidor`.

### Requirement: Contrato assíncrono e erros de uso
**Reason**: A troca de backend que este requisito preparava já aconteceu.
**Migration**: Ver "Falha de conexão" em `dados-no-servidor`; as mensagens de regra continuam descritas em cada capacidade.

### Requirement: Regras de compatibilidade preservadas
**Reason**: Não depende de onde os dados ficam.
**Migration**: Passa para "Cálculo de compatibilidade" em `interessados-e-adocoes`, com as mesmas regras.

### Requirement: Escolha do modo
**Reason**: Só existe um modo.
**Migration**: Ver "Configuração do servidor obrigatória" em `dados-no-servidor`: sem configuração, o app não abre.

### Requirement: Mesmo comportamento nos dois modos
**Reason**: Só existe um modo.
**Migration**: A suíte de contrato continua rodando no dublê de teste e no Supabase local, para o dublê não divergir do servidor.
