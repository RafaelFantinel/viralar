## 1. O projeto

ViraLar (nome provisório) é uma rede colaborativa de adoção de animais. Interface em pt-BR.

- **ONGs e protetores** gerenciam animais, lares temporários e interessados no `/painel`, cada um no seu ambiente.
- **Adotantes** procuram animais na vitrine pública e enviam interesse, sem login.
- Fluxo principal: cadastro → vitrine → interesse → análise → adoção registrada → animal sai da vitrine.

**Fase atual:** app Next.js com dados fictícios no navegador. Não há backend, banco nem login real.
Contexto de produto em `PRODUCT.md`. Trabalho em andamento em `openspec/changes/migrar-telas-para-nextjs/` (`tasks.md` tem o progresso).
O `README.md` ainda descreve o protótipo HTML antigo: não siga os comandos nem a estrutura dele.

## 2. Tecnologias

- Node >= 20.9, npm (`package-lock.json`), TypeScript 5 em modo `strict`, alias `@/*` → `src/*`
- Next.js 16.5.3 (App Router, Turbopack, `cacheComponents` e `partialPrefetching` ligados), React 19.3.1
- Tailwind CSS 4.3.3 (sem `tailwind.config`; tokens no `globals.css`), shadcn/ui sobre `radix-ui`, `lucide-react`, `sonner`
- Zod 4 e React Hook Form 7
- Vitest 4, Testing Library, happy-dom; ESLint 10 com `eslint-config-next`

## 3. Comandos

```bash
npm install
npm run dev                                       # desenvolvimento
npm run build                                     # build de produção (também checa tipos)
npm start                                         # serve o build
npm run lint
npm test                                          # todos os testes, uma vez
npm run test:watch
npx vitest run tests/unit/compatibilidade.test.ts # um arquivo
npx tsc --noEmit                                  # só tipos; exige .next gerado (LayoutProps vem do Next)
```

## 4. Mapa

```
src/domain/               tipos e regras puras; só importa de si mesmo
src/application/          portas.ts (contratos), erros.ts, esquemas/ (Zod)
src/infrastructure/mock/  implementa as portas com localStorage; dados-iniciais.ts tem os dados fictícios
src/components/dados/     ProvedorDados, useConsulta, useAcao: única ligação entre telas e dados
src/components/comum/     campos, diálogo e exibição compartilhados
src/components/ui/        shadcn/ui ajustado (button, dialog, sonner)
src/components/publico/   telas da área pública
src/components/painel/    telas do painel
src/app/                  rotas finas: (publico)/ e painel/
tests/                    unit/, integration/ (mock em memória), componentes/
prototipo/                HTML aprovado, só referência visual; fora do lint
openspec/                 propostas, specs e tarefas
```

Caminho de um dado: tela → `useConsulta`/`useAcao` → contrato em `portas.ts` → adaptador mock → `nucleo.ts` → `localStorage`.
Só `provedor-dados.tsx` importa de `@/infrastructure`. Telas nunca acessam o mock direto.

## 5. Convenções

| Convenção | Exemplo |
|---|---|
| Nomes de código, arquivos e rotas em português; arquivos em kebab-case | `src/domain/visibilidade.ts` |
| `page.tsx` só define metadados e renderiza o componente da tela | `src/app/painel/adocoes/page.tsx` |
| Leitura com `useConsulta`, tratando `carregando`, `erro` e `dados`; alteração com `useAcao` | `src/components/publico/entrar.tsx` |
| Erro mostrado à pessoa é `ErroDeUso`; os demais viram mensagem genérica | `src/application/erros.ts` |
| Esquema Zod valida no formulário e de novo no adaptador, com `validar()` | `src/infrastructure/mock/animais.ts` |
| Formulário: React Hook Form + `zodResolver`, `Campo`, `shouldFocusError: false` e `focarPrimeiroErro` | `src/components/publico/entrar.tsx` |
| Gravação dentro de `nucleo.alterar()`, que trabalha numa cópia e é atômica | `src/infrastructure/mock/solicitacoes.ts` |
| Data e hora vêm do relógio injetado (`nucleo.agora()`), não de `Date.now()`, no adaptador | `src/infrastructure/mock/nucleo.ts` |
| Comentário explica o porquê, em português | `src/components/comum/titulo.ts` |
| Teste com nome `should_..._when_...`; regra pura em `unit/`, repositório em `integration/` | `tests/integration/dados-e-sessao.test.ts` |
| Teste de componente começa com `// @vitest-environment happy-dom` | `tests/componentes/vitrine.test.tsx` |

Armadilhas do Next neste projeto:

- `useParams`, `usePathname` e `useSearchParams` ficam dentro de `<Suspense>` com fallback (`src/app/(publico)/animais/[id]/page.tsx`).
- Páginas visitadas continuam montadas e ocultas: gere ids com `useId` e feche diálogos com `useAberto` (`src/components/comum/dialogo.tsx`).
- `localStorage` só existe no navegador; nenhuma página lê os dados no servidor.

## 6. Interface

- O `DESIGN.md` define o visual; os tokens completos estão no `@theme` de `src/app/globals.css`. Use `bg-acao`, `text-tinta-2`, `rounded-raio` etc.
- Laranja (`acao`) só para ação principal, seleção e contadores. Status e cor de organização sempre acompanhados de texto.
- Breakpoints são próprios (`sm` = 641px, `lg` = 961px…) e as telas usam `max-*`.
- Reutilize `Button` (variantes `padrao`, `primario`, `perigo`, `discreto`, `icone`), `Dialogo`, `Campo`, `Vazio`, `Carregando`, `Etiqueta` e `Foto`.
- `select`, `checkbox` e `radio` são nativos de propósito, estilizados com `campo-texto`, `seta-select` e `foco-dentro`.
- Compare a tela com a equivalente em `prototipo/`, em 1280px e 390px.

## 7. Cuidados

- **Autenticação:** simulada. A senha não é conferida e a guarda do painel roda só no cliente (`src/components/painel/casca.tsx`). Não trate como segurança real.
- **Isolamento:** toda leitura ou alteração de dados da organização passa por `proprios()` ou `buscarProprio()`; o que cruza organizações passa por `podeVer()` ou `estaNaVitrine()`. Mudou algo aqui, teste com duas organizações.
- **Dados de interessados:** só a organização dona do animal vê. Indicadores da rede saem apenas agregados. Contato de organização não sai em leitura pública ou da rede: use `organizacaoPublica()`.
- **Privacidade:** texto que cita uma pessoa guarda `MARCA_PESSOA` e `pessoaId`, nunca o nome. Mudou o aviso em `/privacidade`? Mude `VERSAO_PRIVACIDADE`. Pendências de LGPD em `.lgpd/gaps.md`.
- **Adoção:** o status `adotado` só muda por `registrarAdocao` e `registrarDevolucao`, nunca por `mudarStatus`.
- **Armazenamento:** `localStorage` na chave `viralar:v2` (`nucleo.ts`). Mudou o formato de `DadosDaRede`? Converta os estados já salvos em `atualizacao.ts`.
- **Compatibilidade:** pesos em `src/domain/compatibilidade.ts` são provisórios. O cálculo sugere; quem decide é a organização.
- **Pagamentos:** não existem no projeto.
- **Integrações:** nenhuma. E-mail e WhatsApp são só preferências salvas. Supabase é o destino planejado, mas só entra com uma change própria no OpenSpec.
- **Conteúdo:** não invente depoimentos, métricas ou resultados.

## 8. Permissões

Além do que está no `AGENTS.md`, **pergunte antes de**:

- Mudar pesos do matching, regras de visibilidade ou o formato dos dados salvos
- Alterar contratos em `src/application/portas.ts`
- Mudar `next.config.ts` ou tokens do `globals.css`

**Nunca:**

- Abra arquivos `.env`
- Edite ou apague `prototipo/` sem pedido explícito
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
