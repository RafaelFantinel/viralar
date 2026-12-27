# Plano 7: implantação em homologação e produção

**Objetivo:** app na Vercel falando com dois projetos Supabase Cloud em São Paulo (`sa-east-1`).
**Depende de:** planos 1 a 6.
**Todo passo cria recurso externo:** só com aprovação explícita do usuário, um passo de cada vez.

## Decisões antes de começar

- Fornecedor de SMTP: Resend (escolhido em 2026-12-27; passo a passo no `README.md`). Falta conferir o contrato de tratamento de dados.
- Plano do Supabase em produção. No gratuito, o projeto pausa por inatividade e não há backup com recuperação pontual.
- Plano da Vercel. Conferir nos termos se o Hobby permite o uso por ONG.
- Domínio, que define `site_url` e os redirecionamentos do Auth.

## Passos

1. **Projetos Supabase** de homologação e produção em `sa-east-1`.
2. **Auth** nos dois: confirmação de e-mail ligada, senha mínima 8, proteção contra senhas vazadas (se o plano permitir), `site_url`, redirecionamento para `/auth/confirmar`, SMTP e os modelos de `supabase/templates/`.
3. **Extensões:** `pg_cron` (plano 4).
4. **Esquema:** `supabase db push` nos dois. Seed só em homologação, porque as contas fictícias têm senha conhecida.
5. **Advisors** de segurança e de performance sem alertas nos dois projetos.
6. **Vercel:** Node 22, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em *Preview* (homologação) e *Production* (produção). Nenhuma chave de serviço no app; chaves de Edge Function ficam como segredos do Supabase. Turnstile: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` na Vercel, `TURNSTILE_SECRET_KEY` nos segredos e as duas funções publicadas (`README.md`).
7. **Homologação:** repetir o teste 10.2 do plano 1 com e-mails de verdade e conferir que os links de confirmação e de recuperação abrem no domínio certo.
8. **Produção:** publicar, criar a primeira organização real e acompanhar os logs do Auth e do banco na primeira semana.

## Volta atrás

Sem o mock (plano 2), não há modo demonstração para onde voltar. Volta atrás é publicar de novo o deploy anterior na Vercel; o banco segue as migrações e precisa de migração reversa se uma delas quebrar.

## Pronto quando

Produção no ar, homologação com o seed, e o teste do passo 7 registrado.
