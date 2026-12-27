# Tarefas

`npm test` roda o mock e as unidades, sem Docker. `npm run test:supabase` roda a suíte de contrato e de RLS contra o Supabase local (`supabase start`). As tarefas do grupo 3 mudam `src/application/portas.ts` e só começam depois de o contrato da decisão 6 do `design.md` ser aprovado.

## 1. Preparação

- [x] 1.1 Instalar `@supabase/supabase-js` e `@supabase/ssr` e o Supabase CLI como dependência de desenvolvimento; verificar com `npm ls @supabase/supabase-js @supabase/ssr supabase` e `npm run build`
- [x] 1.2 Rodar `supabase init` e ajustar `supabase/config.toml` (confirmação de e-mail ligada, senha mínima 8, `site_url` e redirecionamentos para `http://localhost:3000/auth/confirmar`); verificar que `supabase start` sobe e que o Studio local abre
- [x] 1.3 Criar `.env.example` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sem valores e confirmar que `.env*` (exceto `.env.example`) está no `.gitignore`; verificar com `git check-ignore .env.local`
- [x] 1.4 Dividir o Vitest em projetos (`padrao` e `supabase`) e criar o script `test:supabase`; verificar que `npm test` continua passando sem Docker e que `npm run test:supabase` roda um teste trivial de conexão ao banco local

## 2. Esquema, RLS e seed

- [x] 2.1 Migração com as tabelas da decisão 4 (`organizacoes`, `organizacoes_contato`, `membros`, `animais`, `lares`, `solicitacoes`, `movimentacoes`, `notificacoes`, `adocoes`, `historico_adocoes`), ids `text`, `timestamptz` e restrições `check` iguais aos esquemas Zod; verificar com `supabase db reset` sem erros
- [x] 2.2 Migração com `org_da_conta()`, `exigir_org()`, RLS ligado em todas as tabelas, políticas de `select` só da própria organização e `revoke insert, update, delete` de `anon` e `authenticated`; verificar com `supabase db lint` e com o *advisor* de segurança local sem alertas
- [x] 2.3 Criar `scripts/gerar-seed.ts`, que gera `supabase/seed.sql` a partir de `criarDadosIniciais(agora)`, com as contas das 3 organizações e senha de teste; verificar que `supabase db reset` carrega 35 animais na vitrine e que o seed não está no caminho do `db push`
- [x] 2.4 Criar `tests/integration/supabase/rls.test.ts` atacando a API direto: visitante não lê nenhuma tabela, Dora Meireles não lê nada da ONG Focinho Livre, conta sem organização não lê nada, e ninguém faz `insert`/`update`/`delete` direto; verificar com `npm run test:supabase`

## 3. Contrato de sessão e modo demonstração

- [x] 3.1 Mudar `RepositorioSessao` em `src/application/portas.ts` conforme a decisão 6 (`modo`, senha em `entrarComEmail` e no cadastro, `reenviarConfirmacao`, `recuperarSenha`, `redefinirSenha`) e criar `ErroEmailNaoConfirmado` em `src/application/erros.ts`; verificar com `npx tsc --noEmit`
- [x] 3.1a Adicionar `esquecerNavegador()` a `RepositorioVitrine` (mock: volta aos dados iniciais) e usar em `apagar-dados.tsx` no lugar de `recomecar()`; verificar que `tests/componentes/privacidade.test.tsx` passa
- [x] 3.2 Adicionar senha (mínimo 8) e confirmação a `entrarEsquema` e `organizacaoEsquema` e o esquema de nova senha; testar em `tests/unit/esquemas.test.ts` senha curta, confirmação diferente e caso válido
- [x] 3.3 Implementar os métodos novos no mock (`modo: "demonstracao"`, senha não conferida, `confirmarEmail: false`); verificar que `tests/integration/dados-e-sessao.test.ts` passa com as assinaturas novas
- [x] 3.4 Transformar `tests/integration/` numa suíte de contrato que recebe a fábrica de repositório (decisão 9), mantendo só no mock os testes de relógio fixo e de `localStorage`; verificar que `npm test` passa com o mesmo número de cenários de antes

## 4. Indicadores em duas partes

- [x] 4.1 Dividir `indicadoresDaRede` em `contarAgregados` (entidades → agregados) e `montarIndicadores` (agregados → `Indicadores`), sem mudar o resultado; verificar que `tests/unit/lares-e-indicadores.test.ts` passa sem alteração e acrescentar um teste de `montarIndicadores` com agregados vazios

## 5. Funções de leitura no banco

- [x] 5.1 Funções `vitrine()` (só a capa nas fotos), `animal_publico(id)` e `organizacoes_publicas()`, `security definer`, sem lar nem contato; verificar em `rls.test.ts` que o visitante recebe só Disponíveis em Vitrine e que Tigre (Rede) não volta
- [x] 5.2 Função `animais_da_rede()` e leitura de animal de parceiro, aplicando `podeVer` e sem `lar_id`; verificar em `rls.test.ts` que Dora Meireles não recebe Privados da ONG Focinho Livre e que nenhum animal de parceira traz lar
- [x] 5.3 Função `indicadores_rede()` com os agregados da decisão 8; verificar com teste de contrato que, com o seed, os indicadores do modo real são iguais aos do mock

## 6. Funções de escrita no banco

- [x] 6.1 Funções de animais: `salvar_animal`, `editar_animal`, `mudar_status` (recusa `adotado`), `mudar_nivel`, `mover_para_lar`, `excluir_animal`, cada uma com movimentação; verificar em `rls.test.ts` que mudar Tonha como Dora Meireles é recusado com "Este registro não existe no seu ambiente." e que `mudar_status` para `adotado` é recusado
- [x] 6.2 Funções de lares: `salvar_lar` e `excluir_lar` (animais voltam para a sede), com as regras de capacidade e espécie de `src/domain/lares.ts`; verificar em `rls.test.ts` o isolamento entre duas organizações e a recusa de lar cheio
- [x] 6.3 Funções de solicitações: `mover_solicitacao`, `anotar`, `encerrar`, `retirar_outros_animais`, `excluir_solicitacao` (recusa com adoção em vigor); verificar em `rls.test.ts` a recusa sobre solicitação de outra organização
- [x] 6.4 Funções `registrar_adocao` e `registrar_devolucao` numa transação (solicitação, animal, outras solicitações abertas, adoção, movimentação); verificar com teste que força falha no meio e confere que nada mudou, e com o cenário de adoção de solicitação de outra organização
- [x] 6.5 Função `enviar_interesse` para visitantes (só animal na vitrine, recusa repetido, cria notificação para a dona com a versão do aviso de privacidade); verificar em `rls.test.ts` que o visitante cria a solicitação, não consegue lê-la de volta e é recusado para Tigre
- [x] 6.6 Funções de rede e notificações: `oferecer_ajuda`, `ler_notificacao`, `ler_todas`; verificar em `rls.test.ts` que a ajuda chega só à dona do animal e que ninguém marca notificação de outra organização
- [x] 6.7 Função `salvar_organizacao` e o gatilho que cria `organizacoes`, `organizacoes_contato` e `membros` na confirmação do e-mail, com a cor atribuída; verificar com teste que um cadastro não confirmado não aparece em `organizacoes_publicas()` e que, confirmado, a organização nasce vazia

## 7. Adaptador Supabase

- [x] 7.1 Criar `src/infrastructure/supabase/cliente.ts` (`createBrowserClient`) e `erros.ts` (P0001 + `erro_de_uso` → `ErroDeUso`, erros de conta da decisão 5, resto → genérico com `console.error`) e a conversão de datas; testar em `tests/unit/` o mapeamento de cada código de erro
- [x] 7.2 Implementar `RepositorioSessao` (entrar, sair, cadastro, reenviar, recuperar, redefinir, `orgAtual`, `salvarOrganizacao`, `modo: "real"`, recusando `entrar(orgId)` e `recomecar()`); verificar com testes de contrato de sessão no projeto `supabase`, incluindo senha errada e e-mail já usado com a mesma resposta de cadastro novo
- [x] 7.3 Implementar `RepositorioVitrine` (favoritos no `Armazenamento` com a chave `viralar:favoritos`); verificar com a suíte de contrato da vitrine no projeto `supabase`
- [x] 7.4 Implementar `RepositorioAnimais`; verificar com a suíte de contrato de animais e lares no projeto `supabase`
- [x] 7.5 Implementar `RepositorioSolicitacoes`; verificar com a suíte de contrato de interesse e adoção no projeto `supabase`
- [x] 7.6 Implementar `RepositorioRede` com `montarIndicadores`; verificar com a suíte de contrato da rede e o teste de indicadores iguais
- [x] 7.7 Rodar a suíte de contrato inteira nos dois projetos; verificar que `npm test` e `npm run test:supabase` passam com os mesmos nomes de cenário

## 8. Telas, rotas e guarda

- [x] 8.1 `provedor-dados.tsx` escolhe o adaptador pelas variáveis da decisão 7 e expõe o modo para as telas; testar em `tests/componentes/provedor-dados.test.tsx` que sem variáveis o modo é demonstração
- [x] 8.2 Tela Entrar: sem contas de demonstração e sem aviso de senha no modo real, "Esqueci a senha", "Reenviar link" quando falta confirmar e volta para `?volta=`; testar com Testing Library os dois modos e conferir em 1280 px e 390 px com teclado
- [x] 8.3 Tela Criar ambiente: senha e confirmação, e tela de "Enviamos um link…" no modo real; testar com Testing Library os dois modos e conferir em 1280 px e 390 px
- [x] 8.4 Telas "Esqueci a senha" e `/entrar/nova-senha`, com `page.tsx` só com metadados; testar com Testing Library resposta neutra e senha curta, e conferir em 1280 px e 390 px nos estados de carregamento e erro
- [x] 8.5 Rota `src/app/auth/confirmar/route.ts` para confirmação e recuperação, com link vencido levando ao aviso; verificar no banco local, com o e-mail capturado pelo Supabase CLI, os três caminhos (confirmar, recuperar, link vencido)
- [x] 8.6 `src/proxy.ts` com `matcher` em `/painel/:path*`, `/entrar` e `/auth/:path*`, renovando a sessão e redirecionando sem sessão; verificar com `npm run build` e abrindo `/painel/interessados` sem sessão no `npm start`, sem nenhum dado do painel no HTML recebido
- [x] 8.6a `/privacidade` no modo real: "Apagar meus dados" diz que apaga só o navegador e orienta a falar com a organização para apagar pedidos; testar com Testing Library os dois modos
- [x] 8.7 Ajustes sem "Recomeçar demonstração" no modo real e casca do painel levando para Entrar quando a sessão cai; testar em `tests/componentes/painel.test.tsx` os dois modos e a sessão encerrada

## 9. Privacidade e documentação

- [x] 9.1 Atualizar `/privacidade` (cookie de sessão, Supabase como operador, região São Paulo) e subir `VERSAO_PRIVACIDADE`; verificar com `tests/componentes/privacidade.test.tsx` e `tests/unit/privacidade.test.ts`
- [x] 9.2 Atualizar `.lgpd/gaps.md` (autenticação e RLS feitos, cadastro sem revelar e-mail feito, pendências novas: captcha no interesse, exclusão de conta, contrato com o SMTP, enumeração de e-mail pela API do Auth); verificar lendo o arquivo
- [x] 9.3 Atualizar `AGENTS.md` (§1 fase atual, §3 comandos `supabase start` e `test:supabase`, §4 mapa com `src/infrastructure/supabase/` e `supabase/`, §7 autenticação e isolamento) e o `context` de `openspec/config.yaml`; verificar com `openspec validate autenticacao-e-banco-supabase --strict`

## 10. Verificação final

- [x] 10.1 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` sem erros
- [x] 10.2 Com o app apontando para o Supabase local, percorrer em dois navegadores: cadastrar duas organizações novas, confirmar os e-mails, cadastrar um animal em cada, enviar interesse como visitante num terceiro navegador e conferir que cada organização vê só o que é dela

## Implantação (depende do usuário)

Estes passos criam recursos externos e só acontecem com aprovação explícita.

- Criar os projetos Supabase de homologação e produção em `sa-east-1` e configurar Auth, SMTP e modelos (decisões 1, 5 e 10).
- `supabase db push` nos dois projetos; seed só em homologação.
- Variáveis na Vercel (*Preview* → homologação, *Production* → produção) e conferência do item 10.2 em homologação.
- Decidir o fornecedor de SMTP, o plano do Supabase e o plano da Vercel (perguntas em aberto do `design.md`).

## Depois desta change

- Arquivar a change depois da revisão.
- Próxima change: fotos no Supabase Storage, rotina de apagar solicitações encerradas há mais de 180 dias (`pg_cron`) e avisos por e-mail.
