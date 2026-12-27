## 1. O projeto

ViraLar (nome provisório) é uma rede colaborativa de adoção de animais. Interface em pt-BR.

- **ONGs e protetores** gerenciam animais, lares temporários e interessados no `/painel`, cada um no seu ambiente.
- **Adotantes** procuram animais na vitrine pública e enviam interesse, sem login.
- Fluxo principal: cadastro → vitrine → interesse → análise → adoção registrada → animal sai da vitrine.

**Fase atual:** app Next.js sobre Supabase Auth e Postgres com RLS. `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` são obrigatórias: sem elas o `npm run build` para (`scripts/checar-ambiente.ts`) e o app em desenvolvimento mostra o erro. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` só é obrigatória fora do Supabase local. Os testes rodam sobre um dublê dos mesmos contratos (`tests/apoio/mock/`). Ainda não há projeto hospedado.
Contexto de produto em `PRODUCT.md`. Trabalho em andamento em `openspec/changes/` (o `tasks.md` de cada change tem o progresso) e a sequência planejada em `docs/planos/`.
O `README.md` tem os passos para rodar e testar localmente.

## 2. Tecnologias

- Node >= 22 (`.nvmrc`; o `@supabase/supabase-js` exige), npm (`package-lock.json`), TypeScript 5 em modo `strict`, alias `@/*` → `src/*`
- Next.js 16.5.3 (App Router, Turbopack, `cacheComponents` e `partialPrefetching` ligados), React 19.3.1
- Tailwind CSS 4.3.3 (sem `tailwind.config`; tokens no `globals.css`), shadcn/ui sobre `radix-ui`, `lucide-react`, `sonner`
- Zod 4 e React Hook Form 7
- Vitest 4, Testing Library, happy-dom; ESLint 10 com `eslint-config-next`

## 3. Comandos

```bash
npm install
npx supabase start                                # banco local (Docker); Studio e e-mails capturados (Mailpit)
cp .env.example .env.local                        # e preencha com API_URL e a chave publishable de `npx supabase status`
npm run dev                                       # desenvolvimento; exige o banco local e o .env.local
npm run build                                     # confere as variáveis, gera o build e checa tipos
npm start                                         # serve o build
npm run lint
npm test                                          # dublê de teste e unidades, sem Docker
npm run test:watch
npx supabase db reset                             # recria o banco local com migrações e seed.sql
npm run seed:fotos                                # envia public/animais ao Storage local; rode depois de start ou db reset
npm run test:supabase                             # contrato e RLS contra o banco local, um arquivo por vez
npm run seed:gerar                                # regenera supabase/seed.sql a partir de tests/apoio/mock/dados-iniciais.ts
npx vitest run tests/unit/compatibilidade.test.ts # um arquivo
npx tsc --noEmit                                  # só tipos; exige .next gerado (LayoutProps vem do Next)
```

## 4. Mapa

```
src/domain/               tipos e regras puras; só importa de si mesmo
src/application/          portas.ts (contratos), erros.ts, esquemas/ (Zod)
src/infrastructure/supabase/ implementa as portas sobre o Supabase; erros.ts traduz erros do banco, configuracao.ts exige as variáveis
src/proxy.ts              renova a sessão e manda para Entrar quem abre o painel sem sessão
src/app/auth/confirmar/   troca o link do e-mail (confirmação e nova senha) por sessão
src/components/dados/     ProvedorDados, useConsulta, useAcao: única ligação entre telas e dados
src/components/comum/     campos, diálogo e exibição compartilhados
src/components/ui/        shadcn/ui ajustado (button, dialog, sonner)
src/components/publico/   telas da área pública
src/components/painel/    telas do painel
src/app/                  rotas finas: (publico)/ e painel/
supabase/                 config.jsonc, migrations/ (tabelas, RLS, funções), seed.sql (gerado), templates/ de e-mail
supabase/functions/       Edge Functions (Deno): enviar-interesse, excluir-conta, enviar-avisos; as regras ficam em _shared/, testadas no Vitest
scripts/                  gerar-seed.ts, fotos-do-seed.ts, enviar-fotos-do-seed.ts, checar-ambiente.ts (prebuild)
tests/                    unit/, componentes/, integration/ (contrato/ roda no dublê e no Supabase; supabase/ só no banco local)
tests/apoio/mock/         dublê de teste das portas, em memória; dados-iniciais.ts tem os dados fictícios do dublê e do seed
openspec/                 propostas, specs e tarefas
```

Caminho de um dado: tela → `useConsulta`/`useAcao` → contrato em `portas.ts` → adaptador do Supabase → RLS ou função do banco. Nos testes, o dublê (`tests/apoio/mock/`) entra no lugar do adaptador.
Na área pública, a página inicial e a do animal também leem no servidor (`vitrine-publica.ts`, em cache para todos) e passam o resultado como `inicial`; a tela confere com o banco ao abrir.
Só `provedor-dados.tsx`, `src/app/acoes.ts` e as páginas públicas que usam `vitrine-publica.ts` importam de `@/infrastructure`. Telas nunca acessam um adaptador direto, e nada em `src/` importa de `tests/`.

## 5. Convenções

| Convenção | Exemplo |
|---|---|
| Nomes de código, arquivos e rotas em português; arquivos em kebab-case | `src/domain/visibilidade.ts` |
| `page.tsx` só define metadados e renderiza o componente da tela | `src/app/painel/adocoes/page.tsx` |
| Leitura com `useConsulta`, tratando `carregando`, `erro` e `dados`; alteração com `useAcao` | `src/components/publico/entrar.tsx` |
| Erro mostrado à pessoa é `ErroDeUso`; os demais viram mensagem genérica | `src/application/erros.ts` |
| Esquema Zod valida no formulário e de novo no adaptador, com `validar()` | `src/infrastructure/supabase/animais.ts` |
| Formulário: React Hook Form + `zodResolver`, `Campo`, `shouldFocusError: false` e `focarPrimeiroErro` | `src/components/publico/entrar.tsx` |
| No dublê, gravação dentro de `nucleo.alterar()`, que trabalha numa cópia e é atômica | `tests/apoio/mock/solicitacoes.ts` |
| Datas são do servidor; no dublê, do relógio injetado (`nucleo.agora()`), não de `Date.now()` | `tests/apoio/mock/nucleo.ts` |
| Comentário explica o porquê, em português | `src/components/comum/titulo.ts` |
| Teste com nome `should_..._when_...`; regra pura em `unit/`, repositório em `integration/` | `tests/integration/dados-e-sessao.test.ts` |
| Teste de componente começa com `// @vitest-environment happy-dom` | `tests/componentes/vitrine.test.tsx` |

Armadilhas do Next neste projeto:

- Endereço errado do painel cai em `src/app/painel/[...resto]/page.tsx`, que leva ao `not-found.tsx` da casca. Falha de tela usa `FalhaInesperada` (`src/components/comum/falha-inesperada.tsx`); `error.tsx` recebe `error: unknown` e `retry`.
- `useParams`, `usePathname` e `useSearchParams` ficam dentro de `<Suspense>` com fallback (`src/app/(publico)/animais/[id]/page.tsx`).
- Páginas visitadas continuam montadas e ocultas: gere ids com `useId` e feche diálogos com `useAberto` (`src/components/comum/dialogo.tsx`).
- `localStorage` só existe no navegador; no servidor, só se lê o que é público.
- `Date.now()` não pode rodar ao pré-renderizar: telas com `inicial` usam o `agora` que vem na leitura.

## 6. Interface

- O `DESIGN.md` define o visual; os tokens completos estão no `@theme` de `src/app/globals.css`. Use `bg-acao`, `text-tinta-2`, `rounded-raio` etc.
- Laranja (`acao`) só para ação principal, seleção e contadores. Status e cor de organização sempre acompanhados de texto.
- Breakpoints são próprios (`sm` = 641px, `lg` = 961px…) e as telas usam `max-*`.
- Reutilize `Button` (variantes `padrao`, `primario`, `perigo`, `discreto`, `icone`), `Dialogo`, `Campo`, `Vazio`, `Carregando`, `Etiqueta` e `Foto`.
- `select`, `checkbox` e `radio` são nativos de propósito, estilizados com `campo-texto`, `seta-select` e `foco-dentro`.
- Confira a tela em 1280px e 390px.

## 7. Cuidados

- **Autenticação:** Supabase Auth com senha e confirmação de e-mail; `proxy.ts` guarda o painel, mas quem protege os dados é o RLS. O dublê de teste não confere senha; isso é testado em `sessao-real.test.ts`. Cadastro e recuperação de senha nunca dizem se um e-mail tem conta.
- **Isolamento:** no dublê, toda leitura ou alteração de dados da organização passa por `proprios()` ou `buscarProprio()`, e o que cruza organizações passa por `podeVer()` ou `estaNaVitrine()`. No banco, leitura própria é por RLS (`org_da_conta()`), o que cruza organizações sai por funções de leitura, e toda escrita é uma função `security definer` que começa com `exigir_org()` e filtra por `org_id`; escrita direta nas tabelas é revogada. Regra nova entra primeiro como teste de contrato (`tests/integration/contrato/`) e em `rls.test.ts`, com duas organizações e visitante.
- **Robôs:** `enviar_interesse` só aceita a chave de serviço; quem chama é a Edge Function `enviar-interesse`, depois de conferir o Turnstile. Não devolva o `execute` a `anon`. As chaves de teste (`src/lib/verificacao.ts` e `config.jsonc`) aceitam qualquer um e só valem no local: segredo novo no `config.jsonc` entra em `SEGREDOS_DE_TESTE`, e `secrets set` para projeto hospedado roda com `--workdir` fora do projeto (`README.md`).
- **Exclusão de conta:** `excluir-conta` confere sessão e senha e apaga fotos, banco (`excluir_organizacao`) e conta, nessa ordem, para poder ser repetida. Tabela nova com dados de organização precisa de `on delete cascade` e entra em `excluir-conta.test.ts`; aviso que cite outra organização preenche `notificacoes.origem_org`.
- **Chaves:** o app só usa a chave pública. A chave de serviço local vem do `supabase status` nos testes e nunca é gravada nem chega ao bundle.
- **Dados de interessados:** só a organização dona do animal vê. Indicadores da rede saem apenas agregados. Contato de organização não sai em leitura pública ou da rede: use `organizacaoPublica()`.
- **Privacidade:** texto que cita uma pessoa guarda `MARCA_PESSOA` e `pessoaId`, nunca o nome. Mudou o aviso em `/privacidade`? Mude `VERSAO_PRIVACIDADE`. Pendências de LGPD em `.lgpd/gaps.md`.
- **Adoção:** o status `adotado` só muda por `registrarAdocao` e `registrarDevolucao`, nunca por `mudarStatus`.
- **Prazo de guarda:** `interno.apagar_encerradas()` roda todo dia pelo `pg_cron` com a regra de `guardaVencida`. Os 180 dias estão no SQL e em `DIAS_GUARDA_ENCERRADAS`: mude os dois juntos.
- **Armazenamento:** os dados da rede ficam só no banco; mudança de esquema é uma migração nova em `supabase/migrations/`, nunca edição de uma já aplicada. No navegador ficam só os favoritos (`viralar:favoritos`) e as respostas de "Encontrar meu par" (`viralar:perfil`, na `sessionStorage`). A chave `viralar:v2` do antigo modo demonstração é apagada ao abrir o app (`repositorio-supabase.ts`). O seed só roda no banco local e no de homologação.
- **Fotos:** `animais.fotos` guarda só caminhos (`<org_id>/<uuid>.jpg`). O original fica no bucket privado `fotos`; o bucket público `vitrine` só tem cópia de quem está na vitrine. Toda escrita que põe ou tira um animal da vitrine termina com `vitrineMudou()` (`src/infrastructure/supabase/fotos.ts`), que acerta as fotos e renova as páginas guardadas. As telas recebem endereços prontos e não usam `next/image` para fotos de animais.
- **Páginas guardadas:** `lerVitrinePublica` e `lerAnimalPublico` valem para todos os visitantes. Nunca use ali cookies, cliente com sessão nem função que dependa de quem pergunta. Escrita que muda dado público chama `vitrineMudou()` ou `renovarPaginasPublicas()`.
- **Compatibilidade:** pesos em `src/domain/compatibilidade.ts` são provisórios. O cálculo sugere; quem decide é a organização.
- **Pagamentos:** não existem no projeto.
- **Avisos por e-mail:** `interno.disparar_avisos()` roda a cada 5 minutos e chama `enviar-avisos`, que manda pelo Resend. O e-mail leva só contagens: nunca nome, contato, respostas nem animal. Notificação nova nasce `pendente` e entra sozinha na próxima rodada.
- **Integrações:** só o Supabase, o Cloudflare Turnstile e o Resend. E-mails de conta (confirmação e recuperação) têm modelos em `supabase/templates/`; os de aviso, em `supabase/functions/_shared/enviar-avisos.ts`. WhatsApp é só preferência salva.
- **Conteúdo:** não invente depoimentos, métricas ou resultados.

## 8. Permissões

Além do que está no `AGENTS.md`, **pergunte antes de**:

- Mudar pesos do matching, regras de visibilidade ou o formato dos dados salvos
- Alterar contratos em `src/application/portas.ts`
- Mudar `next.config.ts` ou tokens do `globals.css`

**Nunca:**

- Abra arquivos `.env`
- Importe `@/infrastructure` numa tela ou React em `src/domain/`

## 9. Antes de terminar

1. `npm run lint`, `npm test` e `npm run build` sem erros.
2. Regra de negócio mudou? Há teste em `tests/`, com cenário de isolamento se tocar dados de organização ou interessado.
3. Tela mudou? Conferida em 1280px e 390px, com teclado e nos estados de carregamento, vazio e erro.
4. Tarefa do OpenSpec concluída? Marque em `tasks.md` só depois de verificar.
5. Resuma o que mudou, o que foi testado e o que ficou pendente.

## Agent skills

### Issue tracker

O trabalho fica no OpenSpec: cada change em `openspec/changes/<nome>/` é a spec, e o `tasks.md` dela é a lista de tarefas. Não há GitHub Issues. Veja `docs/agents/issue-tracker.md`.

### Domain docs

Contexto único: `GLOSSARY.md` e `docs/adr/` na raiz, criados só quando forem necessários. Veja `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
