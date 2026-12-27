## Why

A vitrine e o perfil só mostram os animais depois de baixar o app e consultar o banco. Num celular com rede lenta, a foto do perfil levava 4,3 s para aparecer e a página pulava.

## What Changes

- Vitrine e perfil saem prontos no HTML, a partir de uma leitura pública guardada para todos os visitantes.
- Ao abrir, a tela confere com o banco e troca o que mudou.
- Mudança em animal, organização ou conta renova as páginas públicas na hora.
- O título do perfil vem do servidor.

Fora do escopo: cache dos indicadores da rede, que exigiria abri-los a visitantes; dois ajustes do plano que a medição descartou (ver `design.md`).

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities
- `vitrine-publica`: conteúdo no HTML inicial.
- `dados-no-servidor`: o que pode ser guardado para todos e quando é renovado.

## Impact

- `src/infrastructure/supabase/vitrine-publica.ts`, `src/app/acoes.ts` e as páginas inicial e do animal. `portas.ts` e `next.config.ts` não mudam.
- O build passa a ler o banco: com o Supabase fora do ar ou pausado, ele para.
