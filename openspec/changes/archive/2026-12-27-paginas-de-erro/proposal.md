## Why

Um endereço que não existe ou uma falha inesperada mostram a tela padrão do Next, em inglês e fora do visual do ViraLar. A pessoa fica sem caminho de volta.

## What Changes

- Página "Página não encontrada" em pt-BR na área pública e dentro da casca do painel.
- Tela de falha com "Tentar de novo" na área pública, no painel e, como último recurso, no app inteiro.
- As telas de animal e interessado inexistentes passam a ter título principal na página.

Fora do escopo: serviço externo de registro de erros, códigos de suporte para a pessoa e mudança em `next.config.ts`.

## Capabilities

### New Capabilities
- `paginas-de-erro`: o que a pessoa vê quando o endereço não existe ou quando algo falha, e o que não pode aparecer nessas telas.

### Modified Capabilities

Nenhuma.

## Impact

- `src/app/`: `not-found.tsx`, `error.tsx`, `global-error.tsx` e uma rota que recolhe endereços desconhecidos do painel.
- `src/components/comum/` e `src/components/publico/moldura.tsx`. Banco, contratos e dependências não mudam.
