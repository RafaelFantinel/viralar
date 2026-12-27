# Planos: do protótipo ao sistema em uso real

Escritos em 2026-12-26, a partir do estado da árvore nesse dia. A change `autenticacao-e-banco-supabase` estava com 39 de 44 tarefas marcadas: banco, RLS, funções, adaptador Supabase, telas de conta e `proxy.ts` já existiam.

Cada plano vira uma change no OpenSpec quando começar (`AGENTS.md`, "Issue tracker"). Os planos dizem **o quê** e **como verificar**; a change detalha as decisões.

## Ordem

| # | Plano | Depende de | Tamanho |
|---|---|---|---|
| 1 | [Concluir a change atual](01-concluir-change-atual.md) | — | P |
| 2 | [Tirar o mock do app](02-tirar-mock-do-app.md) | 1 | M |
| 3 | [Fotos no Supabase Storage](03-fotos-no-storage.md) (feito em 2026-12-27) | 1 | M |
| 4 | [Retenção no servidor](04-retencao-no-servidor.md) (feito em 2026-12-27) | 1 | P |
| 5 | [Páginas de erro e de não encontrado](05-paginas-de-erro.md) (feito em 2026-12-27) | — | P |
| 6 | [Prontidão para dados reais](06-prontidao-dados-reais.md) (código feito em 2026-12-27; pendências do usuário em `.lgpd/gaps.md`) | 2, 4 | M (parte fora do código) |
| 7 | [Implantação](07-implantacao.md) | 1 a 6 | M (depende do usuário) |
| 8 | [Avisos por e-mail](08-avisos-por-email.md) (código feito em 2026-12-27; ativo em homologação com o remetente de teste do Resend; falta o domínio) | 7 | M |
| — | [Performance](../performance-nextjs.md), seção "Com o Supabase" | 2, 7 | feito em 2026-12-27 |

```
1 ──┬── 2 ──┐
    ├── 3 ──┤
    └── 4 ──┴── 6 ── 7 ── 8
5 (a qualquer momento) ─┘
```

3, 4 e 5 podem andar em paralelo depois do 1. O 7 só começa com 2, 3, 4 e 6 prontos: depois que entram dados reais, mudar o formato das fotos ou ligar a retenção custa uma migração de dados reais.

## Decisões que travam os planos

| Decisão | Plano | Recomendação |
|---|---|---|
| O mock some de vez ou fica só como dublê de teste fora de `src/`? | 2 | Dublê de teste em `tests/` |
| Fotos em bucket público com caminho imprevisível, ou privado com URL assinada? | 3 | Público, só para animais na vitrine (ver plano) |
| Proteção do envio de interesse: captcha, limite por IP ou os dois? | 6 | Turnstile verificado numa Edge Function |
| Fornecedor de SMTP (Resend, escolhido em 2026-12-27), plano do Supabase e da Vercel | 7 | Em aberto no `design.md` da change atual |

## O que continua no navegador, de propósito

Adotantes não têm login, então dois dados seguem no `localStorage` mesmo no sistema final: favoritos (`viralar:favoritos`) e as respostas de "Encontrar meu par". São do próprio visitante, não da rede, e "Apagar meus dados" em `/privacidade` remove os dois.

## Achados fora dos planos

- **Foco depois de fechar um diálogo** (corrigido em 2026-12-27 na change `foco-e-senha-visivel`; achado em 2026-12-26, na verificação da change `autenticacao-e-banco-supabase`): em `/privacidade`, abrir "Apagar meus dados" pelo teclado e fechar com Escape leva o foco para o `<body>`, não de volta ao botão. O diálogo é o `Dialogo` comum, aberto com `useAberto`, então o mesmo deve acontecer nas outras telas. Cabe numa change pequena de acessibilidade, antes da implantação.
