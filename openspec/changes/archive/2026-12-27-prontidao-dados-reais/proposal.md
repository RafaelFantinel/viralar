## Why

O envio de interesse aceita chamadas de qualquer robô, a organização não tem como excluir a própria conta e o formulário ainda diz que nada é enviado de verdade. São os bloqueios de código para receber dados de pessoas reais.

## What Changes

- O envio de interesse passa por uma verificação contra robôs (Cloudflare Turnstile), conferida no servidor. **BREAKING**: a chamada direta ao banco deixa de aceitar visitantes.
- Ajustes ganha "Excluir conta", com senha: apaga a conta e tudo da organização.
- Sai do formulário o aviso de demonstração, que hoje é falso.
- `/privacidade` cita a Cloudflare e a exclusão de conta, e a versão do aviso muda.
- Rascunhos em `.lgpd/`: registro das operações, plano de resposta a incidentes e processo para pedidos de titulares.
- Build de projeto hospedado passa a exigir a chave pública do Turnstile.

Fora do escopo: limite por IP, captcha no cadastro, termo de uso, encarregado, contratos e confirmação das decisões provisórias, que dependem do usuário e do jurídico e continuam abertos em `.lgpd/gaps.md`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities
- `dados-no-servidor`: envio de interesse exige verificação contra robôs; a chave dela passa a ser configuração obrigatória.
- `acesso-organizacao`: a organização pode excluir a própria conta.
- `vitrine-publica`: formulário de interesse e aviso de privacidade.

## Impact

- `src/application/portas.ts`: `CamposInteresse.verificacao` e `RepositorioSessao.excluirConta(senha)`.
- `supabase/functions/`: primeiras Edge Functions do projeto, `enviar-interesse` e `excluir-conta`.
- Banco: duas migrações. Nova dependência externa: Cloudflare Turnstile.
