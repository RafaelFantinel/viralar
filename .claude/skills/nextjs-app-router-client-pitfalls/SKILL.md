---
name: nextjs-app-router-client-pitfalls
description: Use when writing Next.js App Router client components.
category: frontend
---

# Next.js App Router: armadilhas de componentes cliente

Antes de escrever, leia `node_modules/next/dist/docs/` da versão instalada; esta versão tem APIs diferentes do que o treinamento sugere.

- `useSearchParams`, `usePathname` e `useParams` suspendem em rotas dinâmicas e no prerender: envolva o componente em `<Suspense>` com um `fallback` que já mostre a estrutura, para a página não pular.
- `next/image`: `priority` está descontinuado; use `loading="eager"` com `fetchPriority="high"`.
- `window.history.replaceState` atualiza `useSearchParams`, em transição. Use isso para manter filtros no endereço sem recarregar.
- Com `<Activity>`, páginas visitadas continuam montadas e ocultas: gere ids com `useId` e zere o estado num cleanup de `useLayoutEffect` quando a página for ocultada.
- Na navegação cliente, o Next grava o `<title>` da rota depois dos efeitos da página. Reaplique o título enquanto a página estiver aberta (hook com `MutationObserver`).
- Os tipos `LayoutProps` e `PageProps` são gerados pelo build. Erros de tsc sobre eles aparecem quando `.next` não existe: rode o build antes.
