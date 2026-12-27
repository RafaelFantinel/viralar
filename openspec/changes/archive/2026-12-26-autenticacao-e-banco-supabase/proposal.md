# Proposta: autenticação real e dados no Supabase

## Por quê

Hoje o login é simulado (a senha não é conferida) e o isolamento entre organizações roda no navegador, sobre o `localStorage`. Cada navegador tem a sua própria rede, então uma ONG não consegue usar o app de verdade, e nenhum dado real pode entrar enquanto a proteção depender do cliente (pendência em `.lgpd/gaps.md`). Esta change liga o app a um backend: Supabase Auth para as contas e Postgres com RLS para que o próprio banco recuse o que não for da organização.

## O que muda

- **Contas reais.** Organizações entram com e-mail e senha. O cadastro pede senha e só libera o acesso depois de confirmar o e-mail. Há "Esqueci a senha" com link por e-mail. Uma conta por organização.
- **Dados no servidor.** Organizações, animais, lares, solicitações, movimentações, notificações e adoções passam para o Postgres do Supabase (região São Paulo). Todos os navegadores passam a ver a mesma rede.
- **Isolamento no banco.** Políticas RLS aplicam as regras que hoje estão em `proprios()`, `buscarProprio()`, `podeVer()` e `estaNaVitrine()`. Operações que mexem em mais de uma tabela (registrar adoção, devolução, enviar interesse) rodam numa função do banco, numa transação só.
- **Adotantes continuam sem login.** O envio de interesse passa por uma função do banco que só aceita animais na vitrine e não deixa o público ler nada do que foi enviado. Favoritos continuam no navegador.
- **Guarda do painel no servidor.** Um `proxy.ts` redireciona para Entrar quem não tem sessão, antes de a página carregar. A proteção dos dados continua sendo o RLS.
- **Duas fontes de dados.** O mock no `localStorage` continua existindo como modo demonstração, usado nos testes e no desenvolvimento sem Supabase. Uma variável de ambiente escolhe a fonte.
- **BREAKING (contrato):** `RepositorioSessao` em `src/application/portas.ts` muda: `entrarComEmail` recebe a senha, `cadastrarOrganizacao` recebe a senha e passa a confirmar por e-mail, entram `recuperarSenha` e `redefinirSenha`, e `contasDemo`/`recomecar` só existem no modo demonstração. Pelo `AGENTS.md`, essa alteração precisa de aprovação antes de ser aplicada.
- **BREAKING (comportamento):** no modo real, a tela Entrar não lista contas de demonstração e Ajustes não tem "Recomeçar demonstração". Criar um ambiente com um e-mail já usado não diz mais que o e-mail existe.
- Aviso de privacidade atualizado (cookie de sessão, Supabase como operador, região), com nova `VERSAO_PRIVACIDADE`.

## Capacidades

### Novas capacidades

- `dados-no-servidor`: persistência compartilhada no Postgres, isolamento entre organizações aplicado pelo banco (RLS), operações atômicas e acesso público limitado à vitrine e ao envio de interesse.

### Capacidades modificadas

- `acesso-organizacao`: login com senha conferida, cadastro com confirmação por e-mail sem revelar se o e-mail já existe, recuperação de senha, guarda do painel no servidor, contas de demonstração e "Recomeçar" só no modo demonstração.
- `dados-mockados`: o mock deixa de ser a única fonte e passa a ser o modo demonstração, escolhido por configuração, com o mesmo contrato do modo real.
- `vitrine-publica`: no modo real, "Apagar dados" em `/privacidade` apaga só o que está no navegador e orienta a pedir a exclusão de pedidos à organização.

## Fora do escopo

- **Fotos no Supabase Storage.** Nesta change as fotos continuam como data URL junto do animal. Vão para o Storage na próxima change.
- **Rotina no servidor para apagar solicitações encerradas há mais de 180 dias** (`pg_cron`). Fica para a próxima change. Até lá, a regra só vale no modo demonstração.
- **Avisos por e-mail ou WhatsApp** para a organização. O e-mail desta change é só o de autenticação (confirmação e recuperação de senha).
- Vários membros por organização, convites e papéis.
- Login com Google ou outros provedores, link mágico e MFA.
- Migrar dados salvos no `localStorage` de navegadores para o banco. Os dados de hoje são fictícios.
- Dados fictícios em produção. Os dados iniciais só entram no banco local e em ambientes de teste.
- Cache no servidor (`'use cache'`) da vitrine. Fica para o plano de `docs/performance-nextjs.md`, depois desta change.
- Hospedagem em VPS. O destino é Vercel + Supabase Cloud.

## Impacto

- **Código:** novo adaptador em `src/infrastructure/supabase/` implementando as portas; `src/components/dados/provedor-dados.tsx` escolhe a fonte; `src/components/publico/entrar.tsx`, `cadastro.tsx` e novas telas de recuperação de senha; `src/components/painel/ajustes.tsx`; novo `src/proxy.ts`.
- **Contratos:** `src/application/portas.ts` (`RepositorioSessao`) e esquemas Zod de entrada e cadastro (senha).
- **Banco:** pasta `supabase/` com migrações SQL (tabelas, RLS, funções), `seed.sql` com os dados fictícios para uso local.
- **Dependências novas:** `@supabase/supabase-js`, `@supabase/ssr`; Supabase CLI e Docker para o banco local nos testes.
- **Configuração:** variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` na Vercel. Nenhuma chave de serviço no app. SMTP próprio configurado no painel do Supabase.
- **Testes:** os testes de `tests/integration/` passam a rodar contra os dois adaptadores (mock e Supabase local), com cenários de isolamento entre duas organizações e de visitante sem login.
- **LGPD:** fecha a pendência de autenticação real e RLS em `.lgpd/gaps.md`; exige conferir o contrato de tratamento de dados do Supabase e da Vercel antes de receber dados reais.
