# Design: tirar o mock do app

## Contexto

O motivo está em `proposal.md`, seção "Por quê". Estado atual que pesa na abordagem:

- `criarRepositorioPadrao()` escolhe entre `criarRepositorioMock(localStorage)` e `criarRepositorioSupabase(...)` com base em `configuracaoDoAmbiente()` (`src/infrastructure/supabase/cliente.ts`), que devolve `null` sem as duas variáveis `NEXT_PUBLIC_*`.
- `useModo()` devolve `null` no servidor e na hidratação. `entrar.tsx` e `senha.tsx` mostram `Carregando` até saber o modo, para não exibir contas de demonstração por engano.
- O adaptador Supabase implementa `contasDemo()`, `entrar(orgId)` e `recomecar()` só para recusar ("Disponível só na demonstração.").
- Os testes de componente montam as telas sobre o mock e usam `comoReal()` (`tests/componentes/apoio-telas.tsx`) para trocar só o `modo`. A suíte de contrato (`tests/integration/contrato/`) roda no mock (`contrato-mock.test.ts`) e no Supabase local, e troca de conta por `Fabrica.entrarComo`, que no mock chama `sessao.entrar(orgId)`.
- `atualizacao.ts` mistura duas coisas: converte estados antigos do `localStorage` e apaga solicitações com prazo de guarda vencido. Também exporta `apagarSolicitacao` e `PREFIXO_INTERESSADO`, que `solicitacoes.ts` e `animais.ts` usam.
- `formulario-interesse.tsx` diz "Como esta é uma demonstração…" em qualquer modo, e `indicadores.tsx` diz "Histórico fictício de demonstração" em qualquer modo. Esses textos já estão errados no modo real.
- Não há CI. `npm run build` roda na máquina de quem desenvolve e, mais tarde, na Vercel (plano 7).

## Metas e não metas

**Metas:**
- Nenhum caminho em `src/` chega ao mock, e nada no bundle traz os dados fictícios.
- Um build sem configuração falha antes de compilar, e não depois de publicado.
- `npm test` continua rodando sem Docker, com a mesma cobertura de regras.

**Não metas:**
- Reescrever os testes de componente para rodarem sobre o Supabase.
- Mudar o comportamento do adaptador Supabase além de tirar os métodos de demonstração e limpar a chave antiga.
- Proteger o build contra variáveis com valor errado (endereço inválido, chave de outro projeto). A checagem só confere se as duas variáveis existem.

## Decisões

### 1. O mock vira dublê de teste em `tests/apoio/mock/` (opção A do plano)

Os arquivos de `src/infrastructure/mock/` mudam de pasta, e os imports passam a ser relativos ou `@/` só para `src/`. A suíte de contrato continua rodando contra o dublê e contra o Supabase. É ela que garante que as regras de escrita, que ficam em dois lugares, não divergem.

*Alternativa:* apagar o mock (opção B). Toda a integração rodaria no Supabase local e `npm test` passaria a exigir Docker. Os testes de componente precisariam de outro dublê, feito à mão por tela, e isso dá mais código e menos fidelidade do que o mock atual. Descartada.

*Alternativa:* deixar o mock em `src/` e só tirá-lo do provedor. Ele continuaria ao alcance de qualquer tela e confundiria quem lê o mapa do projeto. Descartada.

### 2. Troca de conta no dublê fica fora do contrato

`criarRepositorioMock()` passa a devolver `RepositorioDeTeste = Repositorio & { entrarComo(orgId: string): Promise<void> }`. `novoRepositorio(orgId)`, `Fabrica.entrarComo` do dublê e os testes de componente usam `entrarComo`. O `entrarComEmail` do dublê continua sem conferir senha. A conferência de senha é testada na suíte do Supabase (`sessao-real.test.ts`).

*Alternativa:* fazer os testes entrarem por `entrarComEmail(email, senha)` com os e-mails do seed. Os testes de componente teriam que conhecer e-mails, e o dublê fingiria uma senha que não confere. Descartada.

### 3. Contrato: o que sai e o que muda em `portas.ts`

- Saem `ModoDados`, `RepositorioSessao.modo`, `contasDemo()`, `entrar(orgId)` e `recomecar()`.
- `Armazenamento` ganha `removeItem(chave)`, para a limpeza da chave antiga (decisão 6). A `memoria()` de `tests/integration/apoio.ts` passa a implementar `removeItem`.
- O comentário de `esquecerNavegador()` perde "Na demonstração, volta aos dados iniciais". O dublê passa a fazer o mesmo que o servidor: limpa só os favoritos. A suíte de contrato de privacidade ganha esse caso.
- O comentário do topo de `portas.ts` deixa de dizer que o mock atende os contratos.

`npx tsc --noEmit` aponta todos os usos. Nenhuma tela chama esses métodos fora de `entrar.tsx` e `ajustes.tsx`.

### 4. Checagem da configuração no `prebuild`

`scripts/checar-ambiente.ts` roda como `prebuild` em `package.json`, com o mesmo carregador de alias de `seed:gerar`. Ele carrega os arquivos `.env*` com `loadEnvConfig` de `@next/env`, na mesma ordem de precedência que o `next build` usa (`.env.production.local`, `.env.local`, `.env.production`, `.env`; o que já está em `process.env` vence). Depois confere as duas variáveis. Faltando alguma, imprime quais faltam e como obtê-las (`npx supabase status`, `.env.example`) e sai com código 1.

A lista de variáveis faltantes vem de uma função pura em `cliente.ts`, `variaveisFaltando(ambiente)`. O script e `exigirConfiguracao()` (decisão 5) usam a mesma função, então a mensagem é igual no build e no navegador.

`@next/env` entra em `devDependencies`, com a mesma versão do `next`. Hoje ele já chega como dependência do `next`, mas importar um pacote não declarado quebra sem aviso numa atualização.

*Alternativa:* ler as variáveis com `node --env-file-if-exists`. Não reproduz a precedência do Next, e uma variável em `.env.production.local` seria ignorada pela checagem e usada pelo build. Descartada.

*Alternativa:* checar em `next.config.ts`. O `AGENTS.md` §8 pede aprovação para mexer nele, e o plano evita isso de propósito. Descartada.

*Limitação:* `next build` chamado direto, sem `npm run build`, pula o `prebuild`. Nesse caso, o erro aparece no navegador (decisão 5). A Vercel usa `npm run build` por padrão.

### 5. Em desenvolvimento, erro claro em vez de demonstração

`configuracaoDoAmbiente()` vira `exigirConfiguracao()`: devolve a configuração ou lança `Error` com a mesma mensagem do `prebuild`. `criarRepositorioPadrao()` passa a montar só o Supabase. O erro sobe do inicializador do `useState` no `ProvedorDados` e aparece no overlay do Next e no console. Não é `ErroDeUso`, porque quem precisa agir é quem desenvolve, não quem usa o app.

*Alternativa:* uma tela amigável de "app não configurado". O build de produção nunca chega a esse ponto, então seria código só para desenvolvimento. Descartada.

### 6. Limpeza de `viralar:v2` ao criar o repositório Supabase

`criarRepositorioSupabase()` chama `armazenamento.removeItem("viralar:v2")` ao ser criado, uma vez por carga do app. A constante fica no adaptador Supabase, com um comentário dizendo de onde a chave vem. `removeItem` de uma chave que não existe não faz nada, então não é preciso marcar que a limpeza já rodou.

`viralar:favoritos` e as respostas de "Encontrar meu par" (`viralar:perfil`, na `sessionStorage`) não são tocados. Só existiu a chave `viralar:v2`: não há referência a `v1` no código.

*Alternativa:* limpar no `ProvedorDados`. O provedor não lida com armazenamento hoje, e testar a limpeza pelo adaptador é mais simples (`memoria()` mais `criarRepositorioSupabase` com um cliente qualquer). Descartada.

### 7. `atualizacao.ts` se divide

As conversões de formato antigo (`completarSolicitacao`, `tirarNomeDaMovimentacao`, `tirarNomeDaNotificacao`) saem, porque o dublê sempre começa dos dados iniciais. A limpeza por prazo de guarda, `apagarSolicitacao` e `PREFIXO_INTERESSADO` ficam no dublê, num arquivo `retencao.ts`. Assim o dublê continua se comportando como o servidor depois do plano 4, e os testes de privacidade que dependem disso seguem valendo.

### 8. `dados-iniciais.ts` em `tests/apoio/mock/`, usado também pelo seed

`scripts/gerar-seed.ts` importa de `../tests/apoio/mock/dados-iniciais`. É estranho um script de produção de dados importar de `tests/`, mas o seed só roda no banco local e na homologação, e esses dados são justamente os do dublê. Mantê-los num lugar só evita que a vitrine dos testes e a do banco local divirjam (a contagem de 35 em `vitrine-publica`).

*Alternativa:* mover para `supabase/` ou `scripts/`. O dublê passaria a importar de fora de `tests/`, e as duas leituras ficariam igualmente estranhas. Descartada.

### 9. Telas: só o caminho real

| Tela | O que sai | O que fica |
|---|---|---|
| `entrar.tsx` | Lista de contas, `Carregando` à espera do modo, dica de senha não conferida | Formulário de e-mail e senha, renderizado direto |
| `cadastro.tsx` | Ramo de painel na hora | Tela de "enviamos um link" |
| `senha.tsx` | `SemSenhaNaDemonstracao` e espera do modo | Recuperar e Nova senha |
| `apagar-dados.tsx` | Textos da demonstração | Textos do modo real |
| `privacidade.tsx` | `QUANDO_APAGA`, aviso da demonstração | Aviso atual do modo real e a seção "Onde ficam", sempre |
| `moldura.tsx` | Apresentação de protótipo | Apresentação da rede, sempre visível |
| `formulario-interesse.tsx` | "Como esta é uma demonstração…" | O resto da confirmação |
| `indicadores.tsx` | "Histórico fictício de demonstração." | Texto do cabeçalho sem essa frase |
| `ajustes.tsx` | `Recomecar` | O resto |

Sem `useModo()`, a primeira renderização no servidor já mostra o texto final, e não há mais o que divergir na hidratação. O texto do aviso de privacidade no modo real não muda, então `VERSAO_PRIVACIDADE` fica como está.

`painel/animais.tsx` não muda: o `modo` dela é o de exibição (mosaico ou lista).

## Riscos e compromissos

- [Desenvolvimento passa a exigir Docker e `supabase start`] → `README.md` e `AGENTS.md` §3 descrevem o caminho. `npm test` continua sem Docker.
- [O dublê pode divergir do servidor numa regra nova] → É o mesmo risco de hoje. A regra nova entra primeiro na suíte de contrato, que roda nos dois (`AGENTS.md` §7).
- [O `AGENTS.md` §9 pede `npm run build`, que agora exige `.env.local`] → Quem roda a checagem precisa do banco local configurado. O `prebuild` diz o que falta.
- [`next build` direto pula o `prebuild`] → O erro aparece no navegador (decisão 5). A implantação (plano 7) usa `npm run build`.
- [Navegadores com a demonstração salva perdem o que fizeram nela, inclusive os favoritos marcados na demonstração, que o mock guardava dentro de `viralar:v2`] → Eram dados fictícios, sem valor fora da demonstração. A limpeza é o comportamento pedido. Os favoritos do modo real, em `viralar:favoritos`, não são tocados.
- [Testes de componente perdem o teste de hidratação dependente do modo] → O teste de `provedor-dados.test.tsx` passa a verificar a hidratação de uma consulta qualquer. A garantia que ele dava (`useModo` nulo no servidor) deixa de ser necessária.

## Plano de migração

1. Contrato e Supabase, com os testes de componente ainda sobre o mock em `src/` (passos pequenos, cada um verde).
2. Telas.
3. Mudança de pasta do mock, com os imports dos testes e do seed.
4. `prebuild`, erro em desenvolvimento e limpeza de `viralar:v2`.
5. Specs e docs.

Não há dados reais nem implantação. Para voltar atrás, basta reverter os commits. A chave `viralar:v2` apagada não volta, mas guardava só dados fictícios.
