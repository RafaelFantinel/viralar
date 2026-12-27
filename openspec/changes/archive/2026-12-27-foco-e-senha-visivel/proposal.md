## Why

Fechar um diálogo jogava o foco para o início da página, e quem usa teclado ou leitor de tela perdia o lugar. E não havia como conferir a senha digitada, o que pesa mais no celular.

## What Changes

- Ao fechar, todo diálogo devolve o foco a quem o abriu.
- Todo campo de senha ganha um botão de olho para mostrar ou ocultar o texto: Entrar, Criar ambiente, Nova senha e Excluir conta.

## Capabilities

### New Capabilities
- `acessibilidade-dos-dialogos`: para onde vai o foco ao fechar um diálogo.

### Modified Capabilities
- `acesso-organizacao`: mostrar e ocultar a senha digitada.

## Impact

`src/components/comum/dialogo.tsx`, `src/components/comum/entrada-senha.tsx` (novo) e as quatro telas com senha. Sem mudança em contratos, banco ou tokens.
