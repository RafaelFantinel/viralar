## 1. Componentes

- [x] 1.1 `Vazio` com título principal, `MolduraPublica` e `FalhaInesperada`. Verificar: testes de componente.
- [x] 1.2 Animal e interessado inexistentes com título principal. Verificar: teste com interessado de outra organização e inexistente mostrando o mesmo texto.

## 2. Rotas

- [x] 2.1 `not-found.tsx` da raiz e do painel, com `painel/[...resto]`. Verificar: teste de componente de cada uma, e 404 em `/nao-existe`.
- [x] 2.2 `error.tsx` nas duas áreas e `global-error.tsx`. Verificar: teste de componente de cada uma, sem o texto do erro na tela.

## 3. Conferência

- [x] 3.1 `/nao-existe`, `/painel/nao-existe`, `/animais/xyz` e uma falha forçada, em 1280 px e 390 px, com teclado.
- [x] 3.2 Desenvolvimento sem configuração ainda mostra o que falta.
- [x] 3.3 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` verdes.
