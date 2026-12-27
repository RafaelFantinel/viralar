## 1. Verificação contra robôs

- [x] 1.1 Módulos puros em `supabase/functions/_shared/` e a função `enviar-interesse`. Verificar: testes unitários recusando token vazio, inválido e falha da Cloudflare, sem gravar.
- [x] 1.2 Migração que tira `enviar_interesse` de `anon` e `authenticated`. Verificar: teste chama a RPC direto como visitante e como conta e recebe recusa; pela função, o pedido chega só à dona.
- [x] 1.3 `CamposInteresse.verificacao`, esquema, adaptador e dublê. Verificar: suíte de contrato nos dois.
- [x] 1.4 Componente `Verificacao` no formulário e retirada do aviso de demonstração. Verificar: testes de componente e tela em 1280 px e 390 px.
- [x] 1.5 Chave pública obrigatória fora do local. Verificar: testes unitários e build com e sem a chave.

## 2. Exclusão de conta

- [x] 2.1 Migração com `origem_org` e `excluir_organizacao`. Verificar: contas e visitante recusados.
- [x] 2.2 Função `excluir-conta` e `excluirConta(senha)` no contrato. Verificar: suíte de contrato com duas organizações; no Supabase, senha errada não muda nada, fotos e conta somem e Dora continua igual.
- [x] 2.3 Seção em Ajustes com diálogo e senha. Verificar: teste de componente e tela em 1280 px e 390 px, com teclado.

## 3. Privacidade e documentos

- [x] 3.1 `/privacidade` e versão do aviso. Verificar: `privacidade.test.tsx`.
- [x] 3.2 Rascunhos em `.lgpd/` e `gaps.md` com o que foi feito e o que depende do usuário. Verificar: leitura.
- [x] 3.3 `README.md`, `AGENTS.md`, `.env.example` e `docs/planos/`. Verificar: leitura.
- [x] 3.4 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` verdes.
