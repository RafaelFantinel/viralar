## Why

A organização só descobre um interessado quando abre o painel, e quem quer adotar fica esperando.

## What Changes

- E-mail para a organização quando chega um interesse ou uma mensagem da rede, se a opção E-mail estiver marcada em Ajustes.
- No máximo um e-mail por hora para cada organização, com as novidades agrupadas e sem dados do interessado.
- Envio pelo Resend, escolhido em 27/12/2026. Os e-mails de conta do Supabase Auth usam o SMTP dele em projeto hospedado.
- `/privacidade` cita o Resend, com nova versão do aviso.

Fora do escopo: WhatsApp, e-mail para o adotante e a ativação em projeto hospedado, que depende da conta no Resend e de um domínio.

## Capabilities

### New Capabilities
- `avisos-por-email`: quando, para quem e com que conteúdo a organização é avisada.

### Modified Capabilities
- `rede-e-indicadores`: Ajustes passa a dizer que o e-mail funciona.
- `vitrine-publica`: aviso de privacidade cita quem envia os e-mails.

## Impact

- Banco: migração com `pg_net`, situação do e-mail em `notificacoes` e agendamento no `pg_cron`.
- `supabase/functions/enviar-avisos`. Sem mudança em `portas.ts`.
- Segredos novos em projeto hospedado: `RESEND_API_KEY`, `AVISOS_REMETENTE`, `AVISOS_TOKEN`, `APP_URL` e dois no Vault.
