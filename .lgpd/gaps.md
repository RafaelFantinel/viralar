# LGPD: decisões e pendências

Atualizado em 26/12/2026. As referências legais precisam de revisão jurídica.

## Corrigidos em 26/12/2026

| Gap | Correção | Onde |
|---|---|---|
| Leituras públicas e da rede devolviam contato e responsável das organizações, e o lar do animal | Só saem os campos públicos | `src/domain/visibilidade.ts` |
| Interessado era cruzado com animais que não pediu | Depende de opção separada, desmarcada por padrão | `src/domain/sugestoes.ts` |
| Aceite era validado e descartado | Grava versão do aviso e data | `src/infrastructure/mock/vitrine.ts` |
| Não havia como excluir interessado ou lar | Exclusão com confirmação na ficha e em Lares | `src/infrastructure/mock/solicitacoes.ts`, `animais.ts` |
| Solicitações encerradas ficavam para sempre | Apagadas após o prazo, ao abrir o app | `src/domain/privacidade.ts`, `src/infrastructure/mock/atualizacao.ts` |
| Nome copiado em movimentações e notificações | O texto guarda só o id; o nome entra na leitura | `src/infrastructure/mock/pessoas.ts` |
| Sem aviso de privacidade | Página `/privacidade`, com link no rodapé e nos formulários (falta o responsável, ver abaixo) | `src/components/publico/privacidade.tsx` |
| Quem não tem conta não conseguia apagar seus dados | Botão "Apagar meus dados" em `/privacidade` | `src/components/publico/apagar-dados.tsx` |
| "Recomeçar" mantinha as respostas de "Encontrar meu par" | Também são apagadas | `src/components/painel/ajustes.tsx` |
| Login revelava se um e-mail tinha conta | Mensagem única | `src/infrastructure/mock/sessao.ts` |
| Campos livres e cadastro de lar sem orientação | Dicas do que evitar e lembrete de avisar a pessoa do lar | Formulários de interesse, lar, adoção e anotações |
| Demonstração podia receber dados reais sem aviso | Aviso nos formulários de interesse e de cadastro | `src/components/publico/` |
| Isolamento entre organizações só no navegador | RLS em todas as tabelas, escrita só por funções do banco que conferem a organização, escrita direta revogada; testado com duas organizações e visitante | `supabase/migrations/20261227000200_acesso.sql`, `tests/integration/supabase/rls.test.ts` |
| Senha não era conferida | Supabase Auth, senha mínima de 8, confirmação de e-mail | `src/infrastructure/supabase/sessao.ts`, `tests/integration/supabase/sessao-real.test.ts` |
| Guarda do painel só no cliente | `proxy.ts` redireciona sem sessão antes de a página carregar (a proteção dos dados continua sendo o RLS) | `src/proxy.ts`, `tests/unit/proxy.test.ts` |
| Cadastro revelava que um e-mail já tinha conta | Resposta igual à de cadastro novo, sem criar nada nem trocar a senha da conta existente | `src/infrastructure/supabase/sessao.ts`, `tests/integration/supabase/sessao-real.test.ts` |
| Aviso não citava operador, região nem cookie | Seção "Onde ficam os dados" no modo real: Supabase como operador em São Paulo, Vercel, cookie de sessão | `src/components/publico/privacidade.tsx` |
| Fotos dentro do banco, sem controle próprio de acesso | Storage com original privado e cópia pública só de animais na vitrine; aviso atualizado (versão 2026-12-28) | `supabase/migrations/20261227000700_fotos.sql`, `tests/integration/supabase/fotos.test.ts` |

## Decisões provisórias no código

| Decisão | Onde | Confirmar com |
|---|---|---|
| Solicitação encerrada é apagada após 180 dias; se ligada a uma adoção, fica | `src/domain/privacidade.ts` | Organizações e jurídico |
| Análise do pedido tratada como procedimento preliminar a contrato (Art. 7º, V) | Formulário de interesse | Jurídico |
| Uso para outros animais depende de opção separada e pode ser retirado | Formulário e ficha do interessado | Jurídico |
| Exclusão recusada com adoção em vigor | `src/infrastructure/mock/solicitacoes.ts`, `supabase/migrations/20261227000500_escrita_solicitacoes.sql` | Jurídico |
| Só maiores de 18 anos, por declaração | Formulário de interesse | Jurídico (avaliar também o ECA Digital) |

## Antes de receber dados reais

- [x] Autenticação real e isolamento no servidor (RLS), com testes entre duas organizações (change `autenticacao-e-banco-supabase`).
- [x] Apagar encerradas por rotina no servidor: `interno.apagar_encerradas()`, todo dia pelo `pg_cron` (`supabase/migrations/20261227000800_retencao.sql`, `tests/integration/supabase/retencao.test.ts`). Vale em cada projeto hospedado depois do `db push`.
- [x] Cadastro sem revelar que um e-mail já tem conta: confirmar por e-mail. O login já não revela.
- [ ] Conferir no Supabase hospedado se o `signUp` chamado direto pela API revela e-mail já usado (`user_already_exists`). Se revelar, avaliar captcha no cadastro.
- [ ] Proteger o envio de interesse contra robôs (captcha, como o Turnstile). Hoje há só limites de tamanho e recusa de pedido repetido.
- [ ] Exclusão da conta da organização, com destino definido para animais, interessados, lares e adoções.
- [ ] Definir quem é o responsável pelo serviço, o encarregado ou canal de atendimento, e publicar em `/privacidade`.
- [ ] Trocar o texto de demonstração de `/privacidade`, do formulário de interesse e do cadastro.
- [ ] Processo para atender pedidos de acesso, correção e exclusão.
- [ ] Registro das operações de tratamento e plano de resposta a incidentes.

## Contratos

- [ ] **ONGs e protetores com o ViraLar:** definir os papéis. Hipótese: a organização é controladora dos interessados e lares; o ViraLar é operador deles e controlador das contas e da vitrine.
- [ ] **Supabase e Vercel:** conferir contrato de tratamento de dados, região e transferência internacional.
- [ ] **SMTP dos e-mails de conta** (confirmação e recuperação de senha): escolher o fornecedor e conferir o contrato de tratamento de dados antes de configurar no Supabase.
- [ ] **E-mail e WhatsApp:** avaliar o fornecedor antes de integrar.
