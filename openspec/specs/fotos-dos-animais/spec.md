# fotos-dos-animais Specification

## Purpose
Guardar as fotos dos animais como arquivos no servidor, com acesso que segue o compartilhamento do animal e sem deixar arquivos esquecidos quando uma foto ou um animal sai do cadastro.

## Requirements

### Requirement: Fotos guardadas como arquivos
Cada foto SHALL ser guardada como arquivo no servidor, e o cadastro do animal MUST guardar só o caminho dela. O servidor MUST recusar arquivo que não seja JPG ou WebP ou que passe de 1 MB, e MUST recusar cadastro com foto em outro formato ou da pasta de outra organização.

#### Scenario: Cadastro com fotos
- **WHEN** a organização cadastra um animal com duas fotos
- **THEN** as duas aparecem na ficha, na mesma ordem, e o cadastro guarda só dois caminhos

#### Scenario: Imagem dentro do cadastro
- **WHEN** um pedido direto ao servidor tenta gravar a imagem em texto no cadastro
- **THEN** o pedido é recusado e nada é gravado

### Requirement: Envio de fotos completo ou desfeito
Se o envio de qualquer foto falhar, o cadastro ou a edição MUST NOT ser gravado, as fotos já enviadas naquela tentativa MUST ser apagadas e a pessoa SHALL ver "Não foi possível enviar as fotos. Nada foi salvo; tente de novo."

#### Scenario: Falha no segundo arquivo
- **WHEN** a organização cadastra um animal com duas fotos e o servidor recusa a segunda
- **THEN** nenhum animal é criado e a primeira foto não fica guardada

### Requirement: Foto segue o compartilhamento do animal
A foto MUST ser legível sem conta só enquanto o animal estiver na vitrine. Organizações da rede SHALL ver as fotos dos animais que podem ver. Ao sair da vitrine por mudança de status, de compartilhamento, adoção ou exclusão, a cópia pública MUST ser retirada.

#### Scenario: Animal privado
- **WHEN** um visitante pede o endereço público da foto de um animal Privado
- **THEN** não recebe a foto

#### Scenario: Animal sai da vitrine
- **WHEN** a organização muda um animal da vitrine para Privado
- **THEN** o endereço público da foto deixa de existir e a organização continua vendo a foto no painel

#### Scenario: Animal entra na vitrine
- **WHEN** a organização muda um animal Disponível de Privado para Vitrine
- **THEN** um visitante vê as fotos dele

### Requirement: Isolamento das fotos entre organizações
Só a organização dona MUST poder enviar, publicar ou apagar arquivos na própria pasta. Outra organização MUST NOT ler a foto de um animal que não pode ver.

#### Scenario: Escrever na pasta de outra organização
- **WHEN** a conta de Dora Meireles tenta enviar ou apagar um arquivo na pasta da ONG Focinho Livre
- **THEN** o arquivo não é criado nem apagado

#### Scenario: Usar a foto de outra organização
- **WHEN** a conta de Dora Meireles tenta cadastrar um animal com o caminho de uma foto da ONG Focinho Livre
- **THEN** o cadastro é recusado

#### Scenario: Foto de animal privado de parceira
- **WHEN** a conta de Dora Meireles pede a foto de Zeca (ONG Focinho Livre, Privado)
- **THEN** não recebe a foto

### Requirement: Sem arquivos esquecidos
Tirar uma foto do cadastro ou excluir o animal SHALL apagar o arquivo. Se a limpeza falhar, a alteração já gravada MUST continuar valendo e a limpeza SHALL ser refeita na próxima vez que a organização usar o painel.

#### Scenario: Remover uma foto
- **WHEN** a organização tira uma foto de um animal e salva
- **THEN** o arquivo dela não existe mais

#### Scenario: Limpeza que falhou
- **WHEN** o animal sai da vitrine, mas a retirada da cópia pública falha
- **THEN** a cópia é retirada na próxima vez que a organização abre o painel
