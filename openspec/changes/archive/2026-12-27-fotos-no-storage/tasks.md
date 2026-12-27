## 1. Banco

- [x] 1.1 Migração com buckets, formato de `animais.fotos`, políticas de `storage.objects` e `fotos_a_conferir()`. Verificar: `npx supabase db reset` sem erro.
- [x] 1.2 `tests/integration/supabase/fotos.test.ts`: Dora não envia, publica, apaga nem lê foto de Focinho; visitante não lê foto de Privado; caminho de outra organização e `data:` recusados. Verificar: testes verdes.

## 2. Seed

- [x] 2.1 `scripts/fotos-do-seed.ts` com o caminho de cada foto, usado por `gerar-seed.ts`, e `npm run seed:fotos`. Verificar: seed sem `/animais/` nas fotos e buckets preenchidos.
- [x] 2.2 `recriarDados()` devolve também os arquivos ao estado do seed. Verificar: a suíte do Supabase não deixa fotos faltando.

## 3. Adaptador

- [x] 3.1 `src/infrastructure/supabase/fotos.ts`: envio com desfazer, endereços e conferência. Verificar: testes unitários da troca entre endereço e caminho.
- [x] 3.2 Leituras de animais, rede, vitrine e adoção com endereços. Verificar: visitante baixa a foto da vitrine e a organização baixa a de um Privado.
- [x] 3.3 Escritas com envio, limpeza e conferência. Verificar: teste de contrato de fotos nos dois adaptadores; no Supabase, falha no segundo arquivo não grava nada, e remover, excluir, tornar privado e adotar retiram os arquivos.

## 4. Telas e documentos

- [x] 4.1 `Foto`, galeria e formulário com `<img>` e comentários atualizados. Verificar: teste de componente e telas em 1280 px e 390 px.
- [x] 4.2 `/privacidade` cita as fotos e a versão muda. Verificar: `privacidade.test.tsx`.
- [x] 4.3 `README.md`, `AGENTS.md`, `supabase/README.md`, `.lgpd/gaps.md` e `docs/planos/`. Verificar: comandos do README conferidos.
- [x] 4.4 `npm run lint`, `npm test`, `npm run test:supabase` e `npm run build` verdes.
