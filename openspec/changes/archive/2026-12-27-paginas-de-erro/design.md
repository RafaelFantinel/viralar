## Context

Guias lidos em `node_modules/next/dist/docs/` (16.5.3). Nesta versão `error.tsx` recebe `error: unknown` e `retry`, que busca e monta de novo; `reset` só monta de novo. Um endereço sem rota usa o `not-found.tsx` da raiz, nunca o de um segmento.

## Goals / Non-Goals

**Goals:** um só componente de falha e um só visual de aviso para todas as telas.

**Non-Goals:** `global-not-found.js`, que é experimental e exigiria mexer em `next.config.ts`.

## Decisions

1. **Rota `painel/[...resto]` que chama `notFound()`.** É o que faz um endereço errado do painel cair em `painel/not-found.tsx`, dentro da casca. Rotas existentes têm prioridade sobre ela. O código da resposta é 200, porque a casca já começou a ser enviada; o Next marca a página com `noindex`.
2. **`MolduraPublica` compartilhada.** O `not-found.tsx` da raiz fica fora do grupo `(publico)`, então o topo e o rodapé saem para um componente usado pelos dois.
3. **`Vazio` com título principal opcional.** Reaproveita o visual e dá um `h1` às páginas que são só o aviso.
4. **`FalhaInesperada` em `comum/`.** `error.tsx` das duas áreas e `global-error.tsx` só informam o link de volta. `role="alert"` anuncia a troca da tela.
5. **`global-error.tsx` importa `globals.css` e as fontes**, porque substitui o layout da raiz.

## Risks / Trade-offs

- [O `not-found.tsx` da raiz vai com todas as páginas] → só usa componentes que a área pública já carrega.
- [`global-error` esconder o aviso de Supabase não configurado em desenvolvimento] → conferir que a janela de erro do Next continua mostrando o que falta.
