---
name: vitest-node20-environment
description: Use when setting up Vitest React tests on Node 20.
category: testing
---

# Vitest em Node 20 para componentes React

- A versão mais recente do Vitest exige Node 22. Em Node 20, fixe a versão 4.1 do Vitest.
- Para testes de componente, use happy-dom. jsdom 26 tem alerta de auditoria em `parse5`, e a correção (jsdom 29) exige Node 22.
- Não instale `@vitejs/plugin-react` só para testes: ele trouxe conflito de peers do Babel. Com JSX automático configurado, o Vitest transforma TSX sozinho.
- Se o Node avisar que a config ESM está sendo carregada como CommonJS, renomeie o arquivo de config para `.mts`.
- `npm install` em Node 20 pode avisar `EBADENGINE` para `hashery` e `hookified`, dependências transitivas do ESLint 10 que pedem Node >= 22.18. O aviso é inofensivo: lint, testes e build passaram. Não troque o ESLint por causa dele; registre a nota no README.
- Após configurar, rode um teste de componente real antes de seguir: um teste trivial não prova que o ambiente DOM funciona.
