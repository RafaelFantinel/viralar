# Tarefas

Antes de começar: esta change muda `src/application/portas.ts` e o formato dos dados salvos no navegador, então precisa de aprovação (`AGENTS.md` §8). Rodar `npm test` depois de cada tarefa que mexer em `src/`.

## 1. Troca de conta do dublê fora do contrato

- [x] 1.1 Em `src/infrastructure/mock/repositorio-mock.ts`, devolver `RepositorioDeTeste` com `entrarComo(orgId)` (design, decisão 2), sem tirar ainda `sessao.entrar`. Verificar: `npx tsc --noEmit` sem erros.
- [x] 1.2 Trocar `sessao.entrar(orgId)` por `entrarComo(orgId)` em `tests/integration/apoio.ts`, `contrato-mock.test.ts` (`Fabrica.entrarComo`), `provedor-dados.test.tsx` e nos demais testes que entram por id. Verificar: `grep -rn "sessao.entrar(" tests` vazio e `npm test` verde.

## 2. Contrato sem modo

- [x] 2.1 Tirar `ModoDados`, `modo`, `contasDemo()`, `entrar(orgId)` e `recomecar()` de `RepositorioSessao`. Acrescentar `removeItem` a `Armazenamento` e a `memoria()`. Atualizar os comentários de `esquecerNavegador()` e do topo de `portas.ts`. Verificar: `npx tsc --noEmit` lista só os usos que as tarefas 2.2 a 2.4 e 3.x removem.
- [x] 2.2 Tirar de `src/infrastructure/supabase/sessao.ts` os métodos de demonstração e `SO_NA_DEMONSTRACAO`, e o caso deles em `tests/integration/supabase/sessao-real.test.ts`. Verificar: `npm run test:supabase -- tests/integration/supabase/sessao-real.test.ts` verde.
- [x] 2.3 Tirar do mock `modo`, `contasDemo`, `entrar` e `recomecar`. Fazer `esquecerNavegador()` limpar só os favoritos, como o servidor, e tirar o caso de `recomecar` de `tests/integration/dados-e-sessao.test.ts`. Verificar: novo caso na suíte de contrato de privacidade, `should_keep_organization_data_when_visitor_forgets_browser`, verde no dublê e no Supabase local.
- [x] 2.4 Em `tests/integration/contrato/privacidade.ts`, tirar `contasDemo()` da checagem de contato. Atualizar o comentário de `Fabrica.entrarComo`. Verificar: `npm test` e `npm run test:supabase` verdes.

## 3. Telas só com o caminho real

- [x] 3.1 `entrar.tsx`: tirar a lista de contas, a espera do modo e a dica de senha não conferida. Atualizar `tests/componentes/entrar.test.tsx` sem `comoReal`, com o caso `should_show_only_email_form_when_entrar_opens`. Verificar: teste verde e Entrar conferida em 1280 px e 390 px, com teclado.
- [x] 3.2 `cadastro.tsx` e `senha.tsx`: manter só o fluxo com confirmação por e-mail e as telas de recuperação. Tirar `SemSenhaNaDemonstracao`. Atualizar `cadastro.test.tsx` e `senha.test.tsx` sem `comoReal`. Verificar: testes verdes e as três telas conferidas em 1280 px e 390 px.
- [x] 3.3 `privacidade.tsx` e `apagar-dados.tsx`: aviso e seção "Onde ficam" sempre, textos de apagar do modo real, sem `QUANDO_APAGA`. `VERSAO_PRIVACIDADE` não muda (design, decisão 9). Atualizar `privacidade.test.tsx` com `should_not_mention_demo_when_privacy_page_opens`. Verificar: teste verde e `/privacidade` conferida em 1280 px e 390 px, incluindo o diálogo de apagar pelo teclado.
- [x] 3.4 `moldura.tsx`, `formulario-interesse.tsx` e `painel/indicadores.tsx`: apresentação da rede sempre no rodapé, sem a frase de demonstração na confirmação do interesse e no cabeçalho de Indicadores. Atualizar `moldura.test.tsx` e `formulario-interesse.test.tsx` com `should_not_mention_demo_when_interest_is_sent`. Verificar: testes verdes e as telas conferidas em 1280 px e 390 px.
- [x] 3.5 `painel/ajustes.tsx`: tirar `Recomecar`. Ajustar o caso de Ajustes em `painel.test.tsx`. Verificar: teste verde e Ajustes conferida em 1280 px e 390 px.
- [x] 3.6 Tirar `useModo()` de `provedor-dados.tsx`, `comoReal` de `apoio-telas.tsx` e os testes de modo de `provedor-dados.test.tsx`. Manter um teste de hidratação sem divergência sobre uma consulta qualquer. Verificar: `grep -rn "useModo\|comoReal\|ModoDados" src tests` vazio, e `npm test` e `npm run lint` verdes.

## 4. Mock para fora de `src/`

- [x] 4.1 Dividir `atualizacao.ts`: sair com as conversões de formato antigo, levar a limpeza por prazo, `apagarSolicitacao` e `PREFIXO_INTERESSADO` para `retencao.ts` (design, decisão 7). Verificar: os testes de privacidade e de prazo de guarda (`tests/integration/privacidade.test.ts`) verdes.
- [x] 4.2 Mover `src/infrastructure/mock/` para `tests/apoio/mock/` e atualizar os imports dos testes e de `scripts/gerar-seed.ts`. `criarRepositorioPadrao()` deixa de importar o mock e monta só o Supabase. Verificar: `grep -rn "infrastructure/mock" src scripts tests` vazio; `npm run seed:gerar` sem diferença em `supabase/seed.sql` (`git diff --exit-code supabase/seed.sql`); `npm test` verde.

## 5. Configuração obrigatória e limpeza do navegador

- [x] 5.1 Em `src/infrastructure/supabase/cliente.ts`, criar a função pura `variaveisFaltando(ambiente)` e trocar `configuracaoDoAmbiente()` por `exigirConfiguracao()`, que lança `Error` com a mensagem que diz o que falta (design, decisão 5). Verificar: testes unitários `should_list_missing_variables_when_environment_is_incomplete` e `should_throw_clear_error_when_supabase_is_not_configured` verdes.
- [x] 5.2 Criar `scripts/checar-ambiente.ts` com `loadEnvConfig` de `@next/env`, pôr `@next/env` (16.5.3) em `devDependencies` e o script em `prebuild` (design, decisão 4). Verificar: `npm run build` com as variáveis vazias no ambiente (`NEXT_PUBLIC_SUPABASE_URL= npm run build`) para com a mensagem; com `.env.local`, o build passa.
- [x] 5.3 Em `criarRepositorioSupabase()`, apagar `viralar:v2` ao criar o repositório (design, decisão 6). Verificar: teste em `tests/integration/` `should_remove_old_demo_when_repository_is_created`, com uma `memoria()` que tem `viralar:v2`, `viralar:favoritos` e um dublê de cliente: `viralar:v2` some e os favoritos continuam iguais.
- [x] 5.4 Conferir o isolamento depois da limpeza: na suíte do Supabase, com `viralar:v2` contendo ids de animais da ONG Focinho Livre e de Dora Meireles, criar o repositório e conferir que os animais e as solicitações das duas no servidor não mudam e que nenhuma vê os da outra. Verificar: `npm run test:supabase` verde.

## 6. Specs e docs

- [x] 6.1 `AGENTS.md`: §1 (uma fonte de dados), §3 (desenvolvimento exige `supabase start` e `.env.local`; `npm run build` também), §4 (sem `infrastructure/mock/`; `tests/apoio/mock/` é o dublê) e §7 (isolamento no dublê, armazenamento só com `viralar:favoritos`, sem `atualizacao.ts`). Verificar: `grep -n "demonstra\|infrastructure/mock\|viralar:v2" AGENTS.md` só mostra o que for histórico de propósito.
- [x] 6.2 Atualizar o `context` de `openspec/config.yaml` (um adaptador; o mock é dublê de teste) e `.env.example`, se ele não disser de onde vêm os valores. Verificar: `openspec context --json` sem erro.
- [x] 6.3 `README.md`: trocar a descrição do protótipo HTML pelos passos de agora (`npm install`, `npx supabase start`, `.env.local` a partir do `npx supabase status`, `npm run dev`). Verificar: seguir os passos numa cópia limpa do repositório e abrir a vitrine com os 35 animais do seed.
- [x] 6.4 `docs/performance-nextjs.md`: marcar que a seção "Fase atual (mock no navegador)" deixou de valer. `docs/planos/02-tirar-mock-do-app.md`: apontar para esta change. Verificar: leitura dos dois trechos.
- [x] 6.5 Verificar: `openspec validate tirar-mock-do-app --strict` sem erros.

## 7. Verificação final

- [x] 7.1 Rodar `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` (com `.env.local`). Verificar: todos verdes, e `grep -rl "Focinho Livre" .next/static` vazio (os dados fictícios fora do bundle).
- [x] 7.2 Abrir o app num navegador com `viralar:v2` salvo de antes: a chave some, os favoritos ficam, e vitrine, Entrar, Criar ambiente, painel e `/privacidade` não citam demonstração, em 1280 px e 390 px, nos estados de carregamento, vazio e erro. Verificar: conferência registrada no resumo da change. Conferido em 2026-12-27: chave apagada, favoritos mantidos e nenhuma menção em 16 telas, mais vitrine vazia, carregamento e falha do banco.

## Depois da implementação

- Arquivar a change depois da revisão (`/openspec-archive-change`) e conferir que `openspec/specs/dados-mockados/` sumiu ou ficou sem requisitos.
