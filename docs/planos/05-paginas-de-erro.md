# Plano 5: páginas de erro e de não encontrado

**Objetivo:** endereço inexistente e falha inesperada mostram uma página em pt-BR, no visual do `DESIGN.md`, e não a tela padrão do Next em inglês.
**Depende de:** nada. Pode entrar a qualquer momento.

## Antes de começar

Ler em `node_modules/next/dist/docs/` os guias de `not-found`, `error` e `global-error` desta versão (16.5.3). As convenções podem ter mudado.

## Tarefas

1. **`src/app/not-found.tsx`:** "Página não encontrada", com links para a vitrine e para Entrar. Reutiliza `Vazio`.
2. **`src/app/painel/not-found.tsx`:** mesma ideia, mas dentro da casca do painel, com link para o início do painel.
3. **`error.tsx` em `(publico)/` e em `painel/`:** mensagem genérica (`AGENTS.md`: erro que não é `ErroDeUso` não mostra detalhes), botão "Tentar de novo" e `console.error` do erro.
4. **`src/app/global-error.tsx`:** último recurso, com `<html>` e `<body>` próprios.
5. **Animal ou interessado inexistente** (`/animais/[id]`, `/painel/animais/[id]`, `/painel/interessados/[id]`). Hoje isso é tratado na tela, porque os dados chegam no cliente. Confirmar que cada uma mostra um estado vazio claro.
6. **Metadados:** títulos pelo padrão de `src/components/comum/titulo.ts`.

## Verificar

- Teste de componente para cada página, com `// @vitest-environment happy-dom`.
- No navegador, abrir `/nao-existe`, `/painel/nao-existe` e `/animais/xyz`, em 1280 px e 390 px, com teclado.
- `npm run build` sem avisos sobre essas rotas.

## Pronto quando

Nenhuma rota mostra mais a página padrão do Next.
