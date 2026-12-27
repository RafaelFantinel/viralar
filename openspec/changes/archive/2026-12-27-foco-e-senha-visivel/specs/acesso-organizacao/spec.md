## ADDED Requirements

### Requirement: Mostrar e ocultar a senha
Todo campo de senha SHALL começar oculto e ter um botão, com nome acessível, que mostra ou oculta o texto sem apagá-lo e sem enviar o formulário. Ao sair da página e voltar, a senha SHALL estar oculta de novo.

#### Scenario: Conferir o que foi digitado
- **WHEN** a pessoa digita a senha em Entrar e aciona "Mostrar senha"
- **THEN** o texto aparece e o botão passa a se chamar "Ocultar senha"

#### Scenario: Voltar à página
- **WHEN** a pessoa sai de Entrar com a senha à mostra e volta
- **THEN** o campo está oculto
