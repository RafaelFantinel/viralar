# Plano 2: tirar o mock do app

**Objetivo:** o app usa sempre o Supabase. Sem modo demonstração, sem dados da rede no `localStorage`.
**Depende de:** plano 1.
**Pede aprovação** (`AGENTS.md` §8): muda `src/application/portas.ts` e o formato dos dados salvos.
**Change:** `openspec/changes/tirar-mock-do-app/` (opção A, mock como dublê de teste).

## Por quê

Hoje `criarRepositorioPadrao()` em `src/components/dados/provedor-dados.tsx` cai no mock quando faltam as variáveis do Supabase. Um build de produção sem variáveis vira silenciosamente uma demonstração, e as telas carregam ramos de `modo` que não servem mais. O mock também pesa no bundle de todas as páginas (`docs/performance-nextjs.md`, item 3).

## Decisão a tomar

| Opção | O que acontece | Custo |
|---|---|---|
| **A. Mock vira dublê de teste** (recomendada) | `src/infrastructure/mock/` vai para `tests/apoio/mock/`; testes de componente e `npm test` continuam sem Docker | Regras de escrita seguem em dois lugares; a suíte de contrato impede divergência |
| B. Mock some | Toda integração roda no Supabase local | `npm test` passa a exigir Docker; testes de componente precisam de outro dublê |

## Tarefas

1. **Contrato.** Tirar de `RepositorioSessao` o `modo`, `contasDemo()`, `entrar(orgId)` e `recomecar()`; tirar `ModoDados`.
   *Verificar:* `npx tsc --noEmit` aponta todos os usos.
2. **Provedor.** `criarRepositorioPadrao()` usa só o Supabase. Sem variáveis, falha cedo e com mensagem clara: checagem num script `prebuild` (não exige mexer no `next.config.ts`) e erro no console em desenvolvimento.
   *Verificar:* `npm run build` sem `.env.local` falha com a mensagem; com ele, passa.
3. **Telas.** Remover os ramos de modo e o `useModo()` em `entrar.tsx`, `cadastro.tsx`, `senha.tsx`, `apagar-dados.tsx`, `ajustes.tsx` e `painel/animais.tsx`. Sai a lista de contas demo, o aviso de senha não conferida, "Recomeçar demonstração" e os avisos de "não use dados reais".
   *Verificar:* testes de componente de cada tela, só com o caminho real; conferir em 1280 px e 390 px.
4. **Mock para fora de `src/`** (opção A). Mover `src/infrastructure/mock/` para `tests/apoio/mock/`. `dados-iniciais.ts` continua servindo `scripts/gerar-seed.ts`. `atualizacao.ts` (conversão de estados antigos do `localStorage`) sai.
   *Verificar:* `grep -r "infrastructure/mock" src` vazio; `npm test` e `npm run test:supabase` passam.
5. **Limpar navegadores antigos.** Na primeira carga, apagar a chave `viralar:v2`, que guardava a rede fictícia. Ficam só `viralar:favoritos` e as respostas de "Encontrar meu par".
   *Verificar:* teste com um `localStorage` contendo `viralar:v2`.
6. **Specs e docs.** Delta no OpenSpec removendo a capacidade `dados-mockados`; `AGENTS.md` §1, §3, §4 e §7; `README.md`. Desenvolvimento local passa a exigir `supabase start` e `.env.local`.
   *Verificar:* `openspec validate --strict`.

## Fora do escopo

Favoritos e respostas de "Encontrar meu par" continuam no navegador (ver `README.md` destes planos).

## Pronto quando

Nenhum import de mock em `src/`, nenhum `modo` nas telas, build falhando sem configuração, e as checagens do `AGENTS.md` §9 verdes.
