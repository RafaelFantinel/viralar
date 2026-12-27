# Issue tracker: OpenSpec

Este repositório não usa GitHub Issues. Specs e tarefas ficam no OpenSpec, em `openspec/`.

## Convenções

- **Change em andamento:** `openspec/changes/<nome>/`, com `proposal.md` (porquê e escopo), `design.md` (decisões técnicas), `specs/` (requisitos em delta) e `tasks.md` (tarefas em checklist).
- **Specs vigentes:** `openspec/specs/<capacidade>/spec.md`.
- **Changes concluídas:** `openspec/changes/archive/<data>-<nome>/`.
- **Tarefa:** um item `- [ ]` no `tasks.md`. Só marque `- [x]` depois de verificar.
- **Criar, aplicar, sincronizar ou arquivar:** use as skills `openspec-propose`, `openspec-apply-change`, `openspec-sync-specs` e `openspec-archive-change`. Não monte a estrutura à mão.

## Quando uma skill disser "publish to the issue tracker"

Pergunte se é uma change nova (skill `openspec-propose`) ou se são tarefas a acrescentar no `tasks.md` da change em andamento.

## Quando uma skill disser "fetch the relevant ticket"

Leia `proposal.md`, `design.md`, `specs/` e `tasks.md` da change. Se ninguém disser qual, liste `openspec/changes/` (sem `archive/`). Se houver uma só, use essa; se houver mais, pergunte.

## Triagem e wayfinding

Não configurados: este rastreador não tem rótulos nem atribuição.
