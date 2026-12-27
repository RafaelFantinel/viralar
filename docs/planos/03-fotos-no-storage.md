# Plano 3: fotos no Supabase Storage

**Objetivo:** fotos dos animais saem da coluna `animais.fotos` (data URL) e vão para o Storage; a coluna guarda só o caminho.
**Depende de:** plano 1. Fazer antes da implantação: com fotos reais no banco, a migração fica cara.
**Pede aprovação:** `next.config.ts` (`images.remotePatterns`), se as fotos passarem pelo `next/image`.

## Por quê

Até 5 fotos em base64 por animal deixam cada linha com megabytes. A vitrine lê tudo isso a cada carga, o banco cresce rápido e o plano gratuito do Supabase acaba logo.

## Decisão a tomar: quem vê a foto

| Opção | Como | Trade-off |
|---|---|---|
| **A. Bucket público, só para quem está na vitrine** (recomendada) | Ao entrar na vitrine, a função copia ou publica a foto em `vitrine/`; fora dela, o arquivo fica num bucket privado | Mais um passo em `mudar_nivel`/`mudar_status`; leitura pública rápida e cacheável |
| B. Bucket privado com URL assinada | Toda leitura pede URL assinada | Sem vazamento de foto de animal Privado; URLs expiram e quebram o cache |
| C. Bucket público com caminho imprevisível | UUID no caminho | Simples, mas quem tiver o link vê a foto de um animal Privado |

## Tarefas

1. **Buckets e políticas** numa migração: tamanho máximo por arquivo, só `image/jpeg` e `image/webp`, escrita só da organização dona (caminho começando por `org_id`).
   *Verificar:* em `rls.test.ts`, organização B não envia nem apaga arquivo na pasta de A; visitante não lê foto de animal Privado.
2. **Compressão no navegador** antes do envio, reaproveitando o que `tests/unit/fotos.test.ts` já cobre.
3. **Adaptador.** `salvarAnimal`/`editarAnimal` enviam os arquivos e mandam só os caminhos para a função do banco. Se o envio falhar no meio, nada fica gravado.
   *Verificar:* teste de contrato com falha forçada no segundo arquivo.
4. **Coluna.** `fotos text[]` passa a guardar caminhos, com `check` de formato. Seed regenerado com as fotos fictícias enviadas ao Storage local.
5. **Apagar órfãos.** Excluir animal ou remover foto apaga o arquivo. A função do banco registra, e o adaptador apaga no Storage.
   *Verificar:* depois de excluir, o arquivo não existe mais.
6. **Privacidade.** Citar o Storage em `/privacidade` e subir `VERSAO_PRIVACIDADE`.

## Fora do escopo

Recorte e edição de imagem; vídeos.

## Pronto quando

Nenhum `data:` em `animais.fotos`, vitrine carregando fotos do Storage, teste de isolamento verde.
