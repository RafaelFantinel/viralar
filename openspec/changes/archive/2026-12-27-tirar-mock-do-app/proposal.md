# Proposta: tirar o mock do app

## Por quê

Hoje `criarRepositorioPadrao()` (`src/components/dados/provedor-dados.tsx`) cai no mock do `localStorage` quando faltam as variáveis do Supabase. Um build de produção sem elas vira uma demonstração sem avisar ninguém. As telas também carregam ramos de `modo` que não servem mais, e o mock entra no bundle de todas as páginas (`docs/performance-nextjs.md`, item 3). Isso precisa sair antes de o app receber dados reais (plano 6) e ser implantado (plano 7).

## O que muda

- **BREAKING** O app passa a usar sempre o Supabase. O modo demonstração deixa de existir: sem contas de demonstração, sem "Recomeçar demonstração", sem aviso de senha não conferida e sem os textos de "isto é uma demonstração".
- **BREAKING** Sem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, o `npm run build` falha com uma mensagem que diz o que falta. Em desenvolvimento, o app mostra o mesmo erro em vez de abrir uma demonstração. Desenvolvimento local passa a exigir `npx supabase start` e `.env.local`.
- **BREAKING** (contrato, `src/application/portas.ts`): saem `ModoDados`, `RepositorioSessao.modo`, `contasDemo()`, `entrar(orgId)` e `recomecar()`. Sai também o `useModo()` do provedor.
- O mock continua só como dublê de teste (opção A do plano): `src/infrastructure/mock/` vai para `tests/apoio/mock/`, e `npm test` continua rodando sem Docker. A suíte de contrato segue rodando no dublê e no Supabase, e é ela que impede os dois de divergirem.
- `dados-iniciais.ts` vai junto para `tests/apoio/mock/` e continua gerando o `supabase/seed.sql`. A conversão de estados antigos do `localStorage` (`atualizacao.ts`) sai. A limpeza por prazo de guarda e os auxiliares que o dublê usa ficam.
- Na primeira carga, o app apaga a chave `viralar:v2` do navegador, onde ficava a rede fictícia. Ficam só `viralar:favoritos` e as respostas de "Encontrar meu par".
- Specs: a capacidade `dados-mockados` sai. A regra de compatibilidade que só ela descrevia vai para `interessados-e-adocoes`. A configuração obrigatória e a limpeza do navegador entram em `dados-no-servidor`. Os requisitos de `acesso-organizacao` e `vitrine-publica` que citavam os dois modos passam a valer para um só.
- Docs: `AGENTS.md` (§1, §3, §4, §7), `README.md`, o `context` de `openspec/config.yaml` e `docs/performance-nextjs.md` (o item 3 da fase do mock deixa de valer).

## Capacidades

### Capacidades novas

Nenhuma.

### Capacidades alteradas

- `dados-mockados`: sai inteira; o que ainda vale já está em `dados-no-servidor` ou passa para `interessados-e-adocoes`.
- `dados-no-servidor`: um requisito novo, o app não abre sem a configuração do servidor; outro novo, a rede fictícia antiga sai do navegador. "Dados compartilhados entre navegadores" deixa de dizer "no modo real".
- `acesso-organizacao`: saem "Entrar com conta de demonstração" e "Recomeçar demonstração". Os requisitos de entrar, criar ambiente, painel, senha, confirmação, recuperação, tentativas e sessão perdem os trechos e cenários do modo demonstração.
- `vitrine-publica`: a contagem de 35 animais passa a se referir ao seed do banco local, não à demonstração. "Apagar dados" passa a ter um comportamento só, o atual do modo real. A tela de interesse enviado deixa de dizer que é uma demonstração.
- `interessados-e-adocoes`: recebe a regra do cálculo de compatibilidade (média ponderada, limite 35 com impedimento, faixas), que estava só em `dados-mockados`.

## Impacto

- **Contrato e provedor:** `src/application/portas.ts`, `src/components/dados/provedor-dados.tsx`, `src/infrastructure/supabase/sessao.ts` e `cliente.ts`.
- **Telas:** `entrar.tsx`, `cadastro.tsx`, `senha.tsx`, `apagar-dados.tsx`, `privacidade.tsx`, `moldura.tsx` e `formulario-interesse.tsx` em `publico/`; `ajustes.tsx` e `indicadores.tsx` em `painel/`. O `modo` de `painel/animais.tsx`, que o plano cita, é o modo de exibição (mosaico ou lista) e não muda.
- **Testes:** todos os que importam `@/infrastructure/mock` (componentes, `integration/`, `unit/` e `integration/supabase/indicadores.test.ts`), além de `tests/componentes/apoio-telas.tsx` (`comoReal` deixa de ser necessário).
- **Scripts:** `scripts/gerar-seed.ts` e um `prebuild` novo em `package.json`. `next.config.ts` não muda.
- **Navegador:** a chave `viralar:v2` some. Favoritos e respostas de "Encontrar meu par" continuam iguais.
- **Aprovação** (`AGENTS.md` §8): muda `portas.ts` e o formato dos dados salvos no navegador.

## Fora do escopo

- Favoritos e respostas de "Encontrar meu par" continuam no navegador (`docs/planos/README.md`).
- Fotos no Supabase Storage (plano 3), retenção no servidor (plano 4) e páginas de erro (plano 5).
- O seed e os dados fictícios do banco local e da homologação continuam como estão. Garantir que produção não recebe o seed é assunto da implantação (plano 7).
- Responsável pelo tratamento e canal de atendimento no aviso de privacidade (plano 6). O texto do modo real não muda, então `VERSAO_PRIVACIDADE` não muda.
- Ganhos de performance além de tirar o mock do bundle (`docs/performance-nextjs.md`, seção "Com o Supabase").
- Pesos e critérios do matching, que seguem em aberto.
