# ViraLar (nome provisório)

Rede colaborativa de adoção: ONGs e protetores independentes cadastram seus animais, escolhem o que compartilhar e acompanham os interessados. O app roda em Next.js sobre o Supabase (Auth, Postgres com RLS e Storage). Ainda não há projeto hospedado em produção.

## Rodar

Precisa de Node 22 (`.nvmrc`) e de Docker, para o Supabase local.

```bash
npm install
npx supabase start          # banco, autenticação, fotos e e-mails locais
npm run seed:fotos          # envia as fotos fictícias ao Storage local
cp .env.example .env.local  # preencha com API_URL e a chave publishable de `npx supabase status`
npm run dev                 # http://localhost:3000
```

Sem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, o `npm run build` para com uma mensagem que diz o que falta, e o `npm run dev` mostra o mesmo erro no navegador. O build também lê a vitrine do banco, então o Supabase precisa estar no ar.

O formulário de interesse usa o Cloudflare Turnstile contra robôs. Localmente valem as chaves de teste da Cloudflare, sem configurar nada, mas é preciso internet. Num projeto hospedado, configure antes de publicar:

1. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` no ambiente do app; sem ela o build para.
2. `npx supabase secrets set TURNSTILE_SECRET_KEY=... --project-ref <ref> --workdir "$(mktemp -d)"` e `npx supabase functions deploy enviar-interesse excluir-conta`.
3. O app novo no ar e, só depois, `npx supabase db push --remote`: a migração fecha o envio direto ao banco, que o app antigo usa.

O banco local começa com os dados fictícios do `supabase/seed.sql`: três organizações e 35 animais na vitrine. Para entrar no painel, use em `/entrar` um destes e-mails com a senha `demonstracao-local`:

- `contato@focinholivre.example` (ONG Focinho Livre)
- `dora@protetora.example` (Dora Meireles)
- `caio@protetor.example` (Caio Brandão)

Entre em mais de uma para ver que cada uma só enxerga os próprios dados. Os e-mails de confirmação e de senha nova chegam no Mailpit, cujo endereço aparece em `npx supabase status`. Para voltar aos dados iniciais, `npx supabase db reset` e depois `npm run seed:fotos`: o reset apaga o registro dos arquivos.

## E-mails num projeto hospedado (Resend)

Localmente nada sai: os e-mails de conta caem no Mailpit e os avisos ficam pendentes. Para ligar num projeto hospedado:

1. No Resend, adicione o domínio, crie os registros de DNS que ele pedir e gere uma chave só de envio.
2. Num arquivo fora do repositório, escreva `RESEND_API_KEY`, `AVISOS_REMETENTE` (`ViraLar <avisos@seu-dominio>`), `APP_URL` e `AVISOS_TOKEN` (um valor aleatório longo). Grave com `npx supabase secrets set --env-file <caminho absoluto> --project-ref <ref> --workdir "$(mktemp -d)"` e apague o arquivo. O `--workdir` é necessário: na pasta do projeto, o CLI envia junto os segredos de teste do `config.jsonc` e troca a chave real do Turnstile. As funções recusam esses valores em projeto hospedado.
3. `npx supabase functions deploy enviar-avisos` e `npx supabase db push --remote`.
4. No editor SQL do projeto: `select vault.create_secret('https://<ref>.supabase.co/functions/v1/enviar-avisos', 'avisos_url');` e `select vault.create_secret('<o mesmo AVISOS_TOKEN>', 'avisos_token');`. A partir daqui os avisos saem.
5. Para os e-mails de conta, em Authentication > SMTP: só com o domínio verificado, servidor `smtp.resend.com`, porta `465`, usuário `resend`, senha igual à chave. Confira também os modelos de `supabase/templates/` e o limite por hora.

## Testes

```bash
npm test               # regras, dublê de teste e telas; não precisa de Docker
npm run test:supabase  # contrato e RLS contra o Supabase local
npm run lint
npm run build          # confere as variáveis, gera o build e checa os tipos
```

## Estrutura de `src/`

| Pasta | Papel |
|---|---|
| `domain/` | Regras puras, sem React: tipos, visibilidade, filtros, compatibilidade, sugestões, pendências, indicadores, textos. Também guarda a marca (`marca.ts`). |
| `application/` | Portas assíncronas do repositório (`portas.ts`) e esquemas Zod dos formulários (`esquemas/`). |
| `infrastructure/supabase/` | Implementa as portas sobre o Supabase. O isolamento entre organizações fica no banco (`supabase/migrations/`). |
| `components/dados/` | `ProvedorDados` e os hooks `useConsulta` e `useAcao`, que ligam as telas ao repositório. |
| `components/comum/`, `publico/`, `painel/` | Componentes compartilhados e as telas da vitrine e do painel. |
| `components/ui/` | Os poucos componentes do shadcn em uso: botão, diálogo e avisos. |
| `app/` | Rotas do App Router: `(publico)/` para a vitrine, `painel/` para a área das organizações. |

Os testes ficam em `tests/`: `unit/` para as regras, `integration/` para os repositórios, `componentes/` para as telas e `apoio/mock/` para o dublê de teste, que implementa as mesmas portas em memória e guarda os dados fictícios usados também pelo seed.

## Trocar a marca

Mude `MARCA` em `src/domain/marca.ts`. Títulos das abas, cabeçalhos e textos leem dali.

## Limites desta versão

- Favoritos e as respostas de "Encontrar meu par" ficam no navegador de quem visita.
- O WhatsApp não envia avisos: é só uma preferência salva. O e-mail avisa a organização, no máximo uma vez por hora; o adotante não recebe e-mail.
- Os pesos da compatibilidade são provisórios e precisam ser validados com quem faz adoção. A nota ordena e explica; a decisão é sempre da organização.
- Os dados do seed são fictícios. Antes de receber dados reais, veja o que falta em `.lgpd/gaps.md`.

## Créditos

Fotos: Unsplash. Ícones: Lucide (ISC). Fonte: Figtree (OFL).
