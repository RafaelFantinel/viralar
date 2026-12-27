## 1. Banco e envio

- [x] 1.1 Migração com situação do e-mail, `avisos_pendentes`, `registrar_avisos` e agendamento. Verificar: `avisos-por-email.test.ts` com duas organizações, canal desmarcado, lida, antiga e intervalo de uma hora; visitante e conta recusados.
- [x] 1.2 Função `enviar-avisos` e envio pelo Resend. Verificar: testes unitários de falha, cota, idempotência, token e corpo sem dados do interessado; função local sem chave mantém tudo pendente.
- [x] 1.3 Caminho do agendamento até a função. Verificar: com o Vault preenchido no banco local, a função responde ao pedido do `pg_net`.

## 2. Telas e documentos

- [x] 2.1 Textos de Ajustes e `/privacidade`, com nova versão. Verificar: testes de componente e tela em 1280 px e 390 px.
- [x] 2.2 `README.md`, `AGENTS.md`, `.lgpd/` e `docs/planos/`. Verificar: leitura.
- [x] 2.3 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` verdes.
