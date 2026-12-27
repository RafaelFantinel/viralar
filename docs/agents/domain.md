# Domain Docs

Como as skills de engenharia leem a documentação de domínio deste repositório.

## Antes de explorar, leia

- **`GLOSSARY.md`** na raiz.
- **`docs/adr/`**: as ADRs que tocam a área em que você vai mexer.

Se algum não existir, siga em frente sem avisar e sem sugerir que seja criado.

## Estrutura

```
/
├── GLOSSARY.md
├── docs/adr/
│   └── 0001-<decisao>.md
└── src/
```

## Use o vocabulário do glossário

Ao nomear um conceito do domínio (num título, numa proposta, no nome de um teste), use o termo como está no `GLOSSARY.md`, sem sinônimos que ele evita. Se o termo não estiver lá, ou você está inventando linguagem que o projeto não usa, ou há uma lacuna: anote.

## Aponte conflitos com ADRs

Se o que você propõe contradiz uma ADR, diga isso explicitamente em vez de passar por cima:

> _Contradiz a ADR-0007 (...), mas vale reabrir porque…_
