# Design: autenticação e dados no Supabase

## Contexto

Motivação em `proposal.md`. O que existe hoje e molda a solução:

- As telas só falam com dados por `useConsulta`/`useAcao`, sobre as portas assíncronas de `src/application/portas.ts`. Só `src/components/dados/provedor-dados.tsx` importa de `@/infrastructure`. Trocar a fonte é trocar o `criarRepositorio` do provedor.
- As regras de isolamento estão em `nucleo.ts` (`orgLogada`, `proprios`, `buscarProprio`) e em `src/domain/visibilidade.ts` (`podeVer`, `estaNaVitrine`, `organizacaoPublica`, `animalSemGestao`).
- Operações com várias gravações (adoção, devolução, interesse, exclusões) dependem de `nucleo.alterar()`, que é atômico.
- Nenhuma página lê dados no servidor; `cacheComponents` está ligado. Telas de `(publico)` e `painel/` são componentes de cliente.
- Os testes de `tests/integration/` exercitam o contrato pelo mock em memória (`tests/integration/apoio.ts`), com relógio fixo.
- Datas são milissegundos (`number`); ids do seed são curtos e legíveis (`focinho`, `a21`).

## Objetivos e não objetivos

**Objetivos:**
- O banco é a fronteira de segurança: um pedido feito direto à API do Supabase, sem passar pelas telas, não lê nem altera nada fora do que as specs permitem.
- As telas não mudam além do que as specs de conta pedem.
- A mesma suíte de testes de contrato roda contra o mock e contra o Supabase local.

**Não objetivos:**
- Renderizar dados no servidor ou usar cache do Next. As telas continuam lendo no cliente.
- Tirar regras de `src/domain/`: elas continuam valendo no mock e na tela.

## Decisões

### 1. Supabase Cloud em São Paulo, app na Vercel

Projeto Supabase na região `sa-east-1` e app na Vercel. Um projeto Supabase para produção e outro para homologação (previews da Vercel), este com os dados fictícios.

*Alternativas:* VPS com Supabase self-hosted ou Postgres + Better Auth. Descartadas por exigirem backup, atualização e monitoramento contínuos de uma equipe pequena (ver conversa que originou a change).

### 2. O navegador fala com o Supabase usando a chave pública e o token da pessoa

O adaptador novo (`src/infrastructure/supabase/`) usa `@supabase/supabase-js` no navegador com a chave pública (*publishable key*). Toda permissão vem do token da sessão, avaliado pelo Postgres. O app não tem chave de serviço em nenhum ambiente de produção.

*Alternativa:* Server Actions com a chave de serviço. Descartada: a chave de serviço ignora o RLS, então um erro de filtro em qualquer ação vazaria a rede inteira, e as telas teriam de mudar para chamar ações em vez das portas.

### 3. Escrita só por funções do banco; leitura própria por RLS

- **Leitura dos próprios dados:** `select` direto nas tabelas, com RLS `org_id = org_da_conta()`. `org_da_conta()` é uma função `security definer`, `stable`, que devolve a organização da conta logada a partir da tabela `membros`.
- **Toda escrita:** funções `plpgsql` `security definer`, com `set search_path = ''`, chamadas por RPC. Cada uma começa com `exigir_org()` (recusa com "Entre na sua conta para continuar.") e filtra todo `update`/`delete` por `org_id`. `insert`, `update` e `delete` diretos nas tabelas são revogados de `anon` e `authenticated`.
- **Leituras que cruzam organizações** (vitrine, animal público, animais da rede, organizações públicas, indicadores) são funções `security definer` que devolvem só as colunas permitidas. Animal de outra organização volta com `lar_id` nulo, como `animalSemGestao`.

Por que funções para toda escrita: quase toda alteração grava também uma movimentação ou notificação, e a função roda numa transação só (atomicidade da spec). Também garante a regra do status `adotado`: `mudar_status` recusa `adotado`, e só `registrar_adocao` e `registrar_devolucao` mexem nele. Sem `update` direto, não há outro caminho.

*Alternativas:* (a) `update` direto com RLS e gatilhos para movimentações e invariantes: espalha regra em gatilhos e deixa a ordem das gravações implícita. (b) Visões `security definer` para a leitura pública: o *advisor* do Supabase as marca como risco, e funções deixam o filtro explícito.

**Custo:** as regras de escrita ficam em dois lugares (TypeScript no mock e SQL no banco). A suíte de contrato da decisão 8 é o que impede os dois de divergirem.

### 4. Esquema

Tabelas em `public`, todas com RLS ligado:

| Tabela | Observação |
|---|---|
| `organizacoes` | Campos públicos: nome, tipo, cidade, UF, cor, sobre. |
| `organizacoes_contato` | Responsável, e-mail, telefone, nível padrão, canais. Separada porque RLS é por linha, não por coluna: só a própria organização lê. |
| `membros` | `usuario_id` (auth.users) → `org_id`. Uma linha por conta, `unique (usuario_id)` e `unique (org_id)` nesta change. O `unique (org_id)` sai quando houver vários membros. |
| `animais`, `lares`, `solicitacoes`, `movimentacoes`, `notificacoes`, `adocoes` | Com `org_id`. `solicitacoes.org_id` é conferido contra o dono do animal na função que cria. |
| `historico_adocoes` | Só no seed: o histórico fictício dos meses anteriores. Vazia em produção. |

- **Ids:** `text` com padrão `gen_random_uuid()::text`. O seed usa os mesmos ids do mock (`focinho`, `a21`), e os testes de contrato não precisam de tradução.
- **Datas:** `timestamptz` com `default now()`. O adaptador converte para milissegundos. As funções usam `now()`, e não datas enviadas pelo navegador, exceto a data informada da adoção, que é validada (não pode ser futura).
- **Fotos:** `fotos text[]` com as data URLs de hoje (até 5 por animal, 800 px). A função da vitrine devolve só a primeira foto de cada animal; o perfil público e o painel devolvem todas. Vão para o Storage na próxima change.
- **Restrições `check`** espelham os esquemas Zod (tamanhos, UF, enums), como última defesa.
- **Erros de regra:** as funções usam `raise exception '<mensagem para a pessoa>' using errcode = 'P0001', hint = 'erro_de_uso'`. O adaptador transforma esse caso em `ErroDeUso`. Qualquer outro erro vira a mensagem genérica e vai para o console.

### 5. Conta, sessão e guarda do painel

- **Cliente:** `@supabase/ssr` (`createBrowserClient`) guarda a sessão em cookies, para o `proxy.ts` enxergar.
- **`src/proxy.ts`:** renova o token a cada pedido e, em `/painel/:path*`, redireciona para `/entrar?volta=<caminho>` quando não há conta válida (`getClaims`). A documentação do Next 16 trata o proxy como checagem otimista; a proteção real continua sendo o RLS.
- **Cadastro:** `signUp` com e-mail, senha e os campos da organização em `options.data`, já validados pelo Zod. Um gatilho em `auth.users`, ao mudar `email_confirmed_at` de nulo para preenchido, cria `organizacoes`, `organizacoes_contato` e `membros` e atribui a cor. Criar só na confirmação evita organizações-fantasma de cadastros nunca confirmados na lista pública.
- **E-mail já usado:** a tela mostra sempre "Enviamos um link…", sem enviar nada à conta existente. O Supabase Auth local (CLI 3.8) responde `user_already_exists` mesmo com a confirmação ligada, então quem traduz para a resposta neutra é o adaptador. Isso fecha a pendência do `.lgpd/gaps.md` para a tela; ver o risco de enumeração pela API. Corrigido durante a tarefa 7.2.
- **Links:** rota `src/app/auth/confirmar/route.ts` troca o `token_hash` (`verifyOtp`) por sessão, para confirmação e para recuperação de senha, e redireciona para `/painel` ou para `/entrar/nova-senha`. Link inválido redireciona para Entrar com o aviso de link vencido.
- **Erros de conta:** `invalid_credentials` vira "Não foi possível entrar…". `email_not_confirmed` vira `ErroEmailNaoConfirmado` (subclasse de `ErroDeUso`), para a tela oferecer "Reenviar link". Limites de tentativa (`over_request_rate_limit`, `over_email_send_rate_limit`) viram "Muitas tentativas. Espere alguns minutos e tente de novo." Os limites são os do Supabase Auth, ajustados no painel.
- **Senha:** mínimo de 8 caracteres no Supabase Auth e no Zod. Proteção contra senhas vazadas fica ligada se o plano permitir.
- **Sessão inválida no meio do uso:** um erro de token no adaptador vira `ErroDeUso("Entre na sua conta para continuar.")`, e a casca do painel, que já relê `orgAtual()`, leva para Entrar.

### 6. Contrato de sessão (pede aprovação, `AGENTS.md` §8)

```ts
type ModoDados = "demonstracao" | "real";

interface RepositorioSessao {
  readonly modo: ModoDados;
  contasDemo(): Promise<OrganizacaoPublica[]>;          // [] no modo real
  orgAtual(): Promise<Organizacao | null>;
  entrar(orgId: string): Promise<void>;                  // só demonstração; recusa no modo real
  entrarComEmail(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
  cadastrarOrganizacao(campos: CamposOrganizacao & { senha: string }): Promise<{ confirmarEmail: boolean }>;
  reenviarConfirmacao(email: string): Promise<void>;
  recuperarSenha(email: string): Promise<void>;
  redefinirSenha(senha: string): Promise<void>;
  salvarOrganizacao(campos: AjustesOrganizacao): Promise<void>;
  recomecar(): Promise<void>;                            // só demonstração; recusa no modo real
}
```

`RepositorioVitrine` ganha `esquecerNavegador(): Promise<void>`, usado por "Apagar meus dados" em `/privacidade`. No mock, volta aos dados iniciais, como hoje. No Supabase, apaga só os favoritos guardados no navegador: um visitante sem conta não tem como provar que é dono de um pedido, então a exclusão de pedidos é feita pela organização ("Excluir dados" na ficha do interessado). Decidido durante a tarefa 3.1.

O mock implementa tudo: não confere senha, `confirmarEmail: false`, `recuperarSenha` e `redefinirSenha` aceitam sem fazer nada. As telas leem `modo` para esconder contas de demonstração, o aviso de senha não conferida e "Recomeçar". As demais portas não mudam.

### 7. Escolha do modo

`provedor-dados.tsx` usa o adaptador Supabase quando `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` estão definidas no build, e o mock quando não estão. São variáveis de build, então quem usa o app não troca o modo. O `.env.example` documenta as duas sem valores.

Favoritos continuam no navegador nos dois modos: o adaptador Supabase recebe o mesmo `Armazenamento` e usa a chave `viralar:favoritos`.

### 8. Indicadores iguais nos dois modos

`indicadoresDaRede` em `src/domain/indicadores.ts` passa a ser dividido em duas partes: uma que conta (entidades → agregados) e outra que monta `Indicadores` a partir dos agregados. O mock usa as duas. No modo real, a função SQL `indicadores_rede()` devolve os mesmos agregados (adoções por organização e mês, total na vitrine, esperando há mais de 90 dias, funil), e o adaptador usa só a parte que monta. Os meses anteriores vêm de `historico_adocoes` quando existir; senão, das adoções registradas naquele mês. A constante de 90 dias aparece no SQL e no domínio, e um teste de contrato compara os dois.

### 9. Um seed só e testes de contrato

- `scripts/gerar-seed.ts` gera `supabase/seed.sql` a partir de `criarDadosIniciais(agora)`. Os dados fictícios continuam com uma fonte só. O seed cria também as contas das 3 organizações com uma senha fixa de teste, só para o banco local e de homologação.
- `tests/integration/apoio.ts` passa a exportar os testes de contrato como uma função que recebe uma fábrica de repositório (`mock` ou `supabase`). Os mesmos arquivos rodam duas vezes, em dois projetos do Vitest.
- O projeto `supabase` usa o banco local (`supabase start`, Docker), reinicia os dados antes de cada arquivo (`supabase db reset` ou `truncate` + seed com a chave de serviço local, que só existe na máquina) e entra como cada organização com a senha de teste.
- `npm test` continua rodando só o mock e as unidades, sem Docker. `npm run test:supabase` roda o projeto `supabase`.
- `tests/integration/supabase/rls.test.ts` ataca a API direto (sem o adaptador): `select`, `insert`, `update` e `delete` em cada tabela como visitante, como Dora Meireles sobre dados da ONG Focinho Livre e como uma conta sem organização.
- Testes que dependem de relógio fixo (180 dias, migração do `localStorage`) continuam só no mock. Os de contrato usam o `agora` da própria execução.

### 10. E-mails de conta

SMTP próprio configurado no Supabase (o SMTP padrão tem limite muito baixo e é só para testes). Modelos de confirmação e recuperação em pt-BR em `supabase/templates/`, versionados. Localmente, o Supabase CLI captura os e-mails sem enviar.

### 11. Node 22

O `@supabase/supabase-js` 2.121 exige Node 22 ou mais novo (WebSocket nativo). O projeto passa de `>=20.9` para `>=22.0.0`, com `.nvmrc` e `@types/node` 22. A Vercel deve usar Node 22. Decidido durante a tarefa 1.4.

## Riscos e trade-offs

- **Regras duplicadas em TypeScript e SQL** → suíte de contrato rodando nos dois adaptadores. Toda regra nova entra primeiro como teste de contrato.
- **Descobrir se um e-mail tem conta chamando a API do Auth direto** (`user_already_exists` no `signUp`). A tela não revela; a API sim. → Conferir no projeto hospedado se o comportamento é o mesmo e, se for, avaliar captcha no cadastro. Registrado em `.lgpd/gaps.md` na tarefa 9.2.
- **Esquecer o filtro de `org_id` numa função `security definer`** → `exigir_org()` no início de toda função de escrita, teste de isolamento por função em `rls.test.ts` e revisão do *advisor* de segurança do Supabase antes de publicar.
- **A nota de compatibilidade no aviso de interesse vem do navegador** (`enviar_interesse` recebe a nota e só a limita de 0 a 100). Repetir os pesos no SQL criaria uma segunda cópia de uma regra provisória que só muda com aprovação. Quem forjar a nota muda só o texto do aviso; a ficha do interessado recalcula pelo perfil. Decidido durante a tarefa 6.5.
- **Abuso do envio de interesse por visitantes** (spam de solicitações) → limites de tamanho nos campos, recusa de repetidos por e-mail e animal. Captcha (Turnstile) fica para quando houver abuso real; está registrado como pendência.
- **Data URLs no banco deixam a vitrine pesada** → a vitrine devolve só a capa. Vai para o Storage na próxima change, antes de abrir para muitas organizações.
- **Projeto gratuito do Supabase pausa após 7 dias sem acesso** → decisão de operação: plano Pro ou acesso periódico. Não muda o código.
- **Organizações de demonstração no banco de homologação têm senha conhecida** → só no projeto de homologação, que não recebe dados reais. Nunca rodar o seed em produção (o comando de deploy não aplica `seed.sql`).
- **Chave de serviço local usada nos testes** → vem do `supabase status` em tempo de execução, nunca é gravada no repositório nem chega ao bundle.
- **`proxy.ts` em toda rota renova sessão e adiciona latência** → `matcher` limitado a `/painel/:path*`, `/entrar` e `/auth/:path*`.
- **Sessão chegando depois dos dados da tela.** No mock a sessão sempre chegava primeiro; no Supabase, não, e telas que liam `useOrg()` assim que os próprios dados carregavam quebravam o painel de vez em quando (achado no percurso da tarefa 10.2). → `ComDados` também espera a organização da casca, e a edição de animal usa `ComOrg`. Teste em `tests/componentes/painel.test.tsx` com a sessão atrasada. Decidido durante a tarefa 10.2.
- **Modo lido durante a hidratação.** No navegador o repositório já existe na primeira renderização, então `useModo()` devolvia o modo enquanto o servidor tinha renderizado sem ele, e Entrar e Cadastro acusavam erro de hidratação. → `useModo()` devolve `null` no servidor e na hidratação (`useSyncExternalStore`). Teste em `tests/componentes/provedor-dados.test.tsx`. Decidido durante a tarefa 10.2.
- **Rodapé chamando o modo real de protótipo.** → O texto do rodapé depende do modo (`src/components/publico/moldura.tsx`). Decidido durante a tarefa 10.2.

## Plano de implantação

1. Criar os projetos Supabase de homologação e produção em `sa-east-1`. Configurar Auth: confirmação de e-mail ligada, senha mínima 8, URL do site e de redirecionamento, SMTP, modelos.
2. `supabase db push` das migrações nos dois. Seed só em homologação.
3. Variáveis na Vercel: homologação para *Preview*, produção para *Production*.
4. Publicar e conferir em homologação: cadastro com confirmação, recuperação de senha, duas organizações isoladas, visitante enviando interesse.
5. Publicar em produção, que começa vazia.

**Volta atrás:** remover as duas variáveis na Vercel e publicar de novo. O app volta ao modo demonstração, que é o estado atual. Os dados no banco continuam lá para uma nova tentativa.

## Perguntas em aberto

- Qual fornecedor de SMTP (Resend, Brevo, outro)? Depende de avaliar o contrato de tratamento de dados (`.lgpd/gaps.md`). Não muda o código.
- Plano gratuito ou Pro do Supabase em produção (ver risco de pausa)?
- O plano Hobby da Vercel serve para o uso por ONG, ou é preciso o Pro? Conferir nos termos antes de publicar.
