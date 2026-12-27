## Context

Motivação em `proposal.md`. O adaptador roda no navegador com a chave pública; quem protege os dados é o banco. O SQL não consegue copiar nem apagar arquivos do Storage (`storage.protect_delete` recusa), só a API consegue.

## Goals / Non-Goals

**Goals:** acesso à foto igual ao do animal, contratos de `portas.ts` intactos, limpeza que se corrige sozinha.

**Non-Goals:** miniaturas, CDN própria, conversão de fotos antigas em base64.

## Decisions

1. **Dois buckets com o mesmo caminho.** `fotos` (privado, o original) e `vitrine` (público, cópia só de quem está na vitrine). Caminho: `<org_id>/<uuid>.<jpg|webp>`. Alternativas: só URL assinada (expira e quebra o cache da vitrine) e só bucket público com caminho imprevisível (quem guardou o link vê foto de animal Privado).
2. **O contrato continua com `fotos: string[]`.** Na leitura, o adaptador troca o caminho por um endereço: público na vitrine, assinado por 8 horas no painel e na rede. Na escrita, `data:` vira arquivo enviado e um endereço já conhecido volta a ser caminho. As telas não conhecem o Storage.
3. **`check` com a organização no caminho.** `animais.fotos` só aceita caminhos da pasta da própria organização. Sem isso, uma organização poderia pôr no seu animal o caminho da foto privada de outra e ganhar acesso a ela.
4. **Políticas pelo animal.** Ler `fotos`: a dona da pasta ou quem pode ver (`interno.pode_ver`) um animal que usa a foto. Gravar em `vitrine`: só a dona, e só foto de animal na vitrine.
5. **Conferência em vez de fila.** `fotos_a_conferir()` compara os animais com os arquivos e devolve o que publicar, recolher e apagar. O adaptador chama depois de cada escrita que afeta fotos e uma vez ao abrir o painel. Uma fila gravada por cada função do banco faria o mesmo com uma tabela a mais e um ponto de falha por função.
6. **Uma hora de tolerância para foto sem animal.** Um arquivo sem animal pode ser um envio em andamento em outra aba. Só some pela conferência depois de uma hora; o que o adaptador sabe que saiu (edição, exclusão) ele apaga na hora.
7. **`<img>` no lugar de `next/image` para fotos de animais.** Elas já chegam com até 800 px. Assim `next.config.ts` não muda, e o otimizador não guarda cópia de foto que saiu da vitrine.
8. **Seed por comando.** O SQL não grava arquivos, então `npm run seed:fotos` envia `public/animais/` ao Storage. O caminho sai do número da foto, igual no seed e no envio.

## Risks / Trade-offs

- [Cópia pública em cache depois de sair da vitrine] → validade de 1 hora no arquivo.
- [Aba fechada entre a mudança e a retirada da cópia] → a conferência ao abrir o painel corrige.
- [Endereço assinado vale 8 horas mesmo se o animal virar Privado] → só quem já podia ver a foto tem o endereço.

## Migration Plan

`npx supabase db push --remote` e, na homologação, recriar o seed e enviar as fotos. A migração esvazia `fotos` com formato antigo: hoje só há dados fictícios. Voltar atrás exige outra migração.
