## Context

Ver `proposal.md`. Hoje o navegador chama `enviar_interesse` com a chave pública, então qualquer script também pode. A conta em `auth.users` e os arquivos do Storage só saem por API com chave de serviço, que não pode chegar ao navegador.

## Goals / Non-Goals

**Goals:** conferir a verificação onde o visitante não alcança; exclusão completa e repetível.

**Non-Goals:** limite por IP (guardaria mais um dado pessoal), fila de moderação, período de arrependimento na exclusão.

## Decisions

1. **Turnstile numa Edge Function.** `enviar-interesse` confere o token na Cloudflare e chama a RPC com a chave de serviço; só `service_role` executa `enviar_interesse`. Alternativa: limite por IP no banco, que erra com redes compartilhadas e guarda IP. O IP do visitante não é repassado por nós à Cloudflare.
2. **Falha fechada.** Sem segredo configurado, token vazio ou Cloudflare fora do ar, nada é gravado.
3. **Lógica separada do Deno.** `supabase/functions/_shared/` tem módulos puros, com a rede injetada, testados no Vitest; cada `index.ts` só liga as partes.
4. **Token dentro de `CamposInteresse`.** Assim o mesmo esquema Zod valida no formulário e no adaptador, e a mensagem aparece como a dos outros campos. O token não é gravado.
5. **Chaves de teste só no local.** A Cloudflare publica chaves que sempre aceitam. O app usa a pública quando o Supabase é local; `config.jsonc` usa a secreta, que só vale para a pilha local. Em projeto hospedado as duas são obrigatórias.
6. **Excluir apaga tudo, sem anonimizar.** Nenhum dado precisa ficar: os indicadores são calculados na hora e perdem as adoções dela. Guardar registros de adoção por obrigação legal é pergunta para o jurídico, anotada em `.lgpd/gaps.md`.
7. **Ordem: senha, fotos, banco, conta.** Cada etapa pode ser repetida. O banco vem depois das fotos porque é ele que diz de quem é a pasta; a conta vem por último para a pessoa poder tentar de novo.
8. **`excluir_organizacao(p_usuario)` só para `service_role`.** Foge da regra de começar por `exigir_org()` porque quem chama é a Edge Function, que já conferiu sessão e senha. Aberta às contas, deixaria fotos e conta para trás.
9. **`notificacoes.origem_org`.** Avisos da rede guardam o nome da organização no texto. A coluna liga o aviso a quem o gerou e sai em cascata; avisos antigos, sem a coluna, saem pelo nome no começo do texto.

## Risks / Trade-offs

- [Cloudflare fora do ar impede envios] → mensagem pede para tentar de novo; o formulário continua preenchido.
- [Bloqueadores escondem a verificação] → a tela diz o que aconteceu.
- [Interessados não são avisados da exclusão] → o diálogo pede para falar com eles antes.

## Migration Plan

Em cada projeto hospedado: criar o site no Turnstile; `npx supabase secrets set TURNSTILE_SECRET_KEY=…`; `npx supabase functions deploy enviar-interesse excluir-conta`; `NEXT_PUBLIC_TURNSTILE_SITE_KEY` na Vercel; publicar o app; por último `npx supabase db push --remote`, que fecha a chamada direta. Voltar atrás: devolver o `execute` a `anon` numa migração nova.

## Open Questions

- Registros de adoção precisam ser guardados depois da exclusão da organização?
