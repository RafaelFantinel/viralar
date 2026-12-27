## Why

As fotos ficam em base64 dentro de `animais.fotos`: até 5 por animal, com megabytes por linha. A vitrine lê tudo isso a cada carga e o banco cresce rápido. Trocar o formato agora, antes de haver dados reais, evita uma migração cara depois.

## What Changes

- Fotos passam a ser arquivos no Storage; a coluna `animais.fotos` guarda só o caminho de cada uma. **BREAKING** para o formato dos dados salvos: valores antigos (data URL ou caminho estático) são esvaziados pela migração.
- O original fica numa área privada. Só a foto de animal que está na vitrine ganha uma cópia pública, retirada quando ele sai de lá.
- O servidor confere tipo, tamanho e dono de cada arquivo.
- Excluir um animal ou tirar uma foto apaga o arquivo.
- As fotos fictícias do seed vão para o Storage local por um comando próprio.
- `/privacidade` cita as fotos e a versão do aviso muda.

Fora do escopo: recorte e edição de imagem, vídeos, mudança em `next.config.ts` e aplicar a migração na homologação.

## Capabilities

### New Capabilities
- `fotos-dos-animais`: onde as fotos ficam, quem pode ver, enviar e apagar cada arquivo, e o que acontece quando o animal entra ou sai da vitrine.

### Modified Capabilities
- `gestao-animais`: excluir um animal passa a apagar também os arquivos das fotos.
- `vitrine-publica`: o aviso de privacidade passa a dizer onde ficam as fotos.

## Impact

- Banco: migração nova com buckets, políticas de `storage.objects`, formato de `animais.fotos` e função de conferência.
- `src/infrastructure/supabase/`: envio, leitura e limpeza de fotos. Os contratos de `src/application/portas.ts` não mudam.
- Telas: as fotos deixam de passar pelo `next/image`, pois já saem reduzidas do navegador.
- `scripts/`, seed, testes do Supabase, `README.md` e `AGENTS.md`.
