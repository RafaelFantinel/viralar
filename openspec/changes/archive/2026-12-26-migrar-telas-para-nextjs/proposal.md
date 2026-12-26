# Proposta: migrar as telas do protótipo para Next.js

## Por quê

O protótipo em HTML, CSS e JavaScript puros foi aprovado como referência de fluxo e de visual. Para seguir rumo à stack de destino (Next.js + TypeScript, Tailwind + shadcn/ui, depois Supabase), as telas precisam existir em código de aplicação, com rotas, componentes e tipos. O backend continua mockado nesta etapa, para separar o risco de reescrever a interface do risco de ligar o banco.

Esta é a change que trata explicitamente da migração prevista na configuração do projeto.

## O que muda

- **BREAKING** A raiz do repositório passa a ser um app Next.js (App Router) com TypeScript. O protótipo HTML (`*.html`, `js/`, `css/`, `tests/regras.test.js`) é movido para `prototipo/`, intacto, como referência visual até a próxima change decidir removê-lo.
- Todas as telas do protótipo ganham uma rota Next.js equivalente, com o mesmo conteúdo, os mesmos textos e o mesmo comportamento:
  - Públicas: vitrine, página do animal, formulário de interesse, encontrar meu par, entrar, criar ambiente.
  - Painel: início, animais (lista, cadastro, edição, ficha), lares temporários, movimentações, interessados (quadro e ficha), adoções, rede, compatibilidade, notificações, indicadores, ajustes.
- As rotas do painel deixam de usar `#/` e passam a ser caminhos reais (`/painel/animais/[id]` etc.). Links salvos em notificações seguem o novo formato.
- Estilo reescrito com Tailwind + shadcn/ui, usando os tokens do `DESIGN.md` (cores, Figtree, raios, cores de organização e de status). O resultado deve ficar visualmente igual ao protótipo aprovado.
- As regras puras de `js/dominio.js` são portadas para TypeScript sem mudar o resultado (visibilidade, filtros, compatibilidade, lares, indicadores).
- O estado de `js/estado.js` vira uma camada de dados mockada atrás de um contrato assíncrono (repositórios), pronta para ser trocada pelo Supabase depois. Os dados fictícios de `js/dados.js` são portados como estão.
- Os testes de `tests/regras.test.js` são portados para Vitest, com os mesmos nomes de cenário.
- `openspec/config.yaml` e `README.md` são atualizados para a nova fase (Next.js com dados mockados; testes com Vitest).

## Capacidades

### Novas capacidades

Não há specs principais no projeto ainda. As capacidades abaixo registram, como requisito, o comportamento que o protótipo aprovado já tem e que as telas Next.js precisam manter.

- `vitrine-publica`: vitrine com barra da rede, filtros, busca, ordenação e favoritos; página do animal; formulário de interesse; encontrar meu par.
- `acesso-organizacao`: entrar com conta de demonstração ou e-mail, criar ambiente, sair, proteção das rotas do painel, recomeçar demonstração.
- `gestao-animais`: cadastro, edição e exclusão de animais com fotos; status; nível de compartilhamento; lares temporários; histórico de movimentações.
- `interessados-e-adocoes`: quadro de interessados por etapa, ficha com compatibilidade explicada, encerramento, registro de adoção e de devolução.
- `rede-e-indicadores`: animais compartilhados pela rede, oferta de ajuda, notificações, compatibilidade cruzada e indicadores agregados.
- `dados-mockados`: contrato de acesso a dados, persistência local da demonstração e isolamento entre organizações aplicado nessa camada.

### Capacidades modificadas

Nenhuma (não há specs principais em `openspec/specs/`).

## Fora do escopo

- Supabase, autenticação real, conferência de senha, RLS e qualquer backend de verdade. O isolamento continua simulado na camada mockada.
- Envio de e-mail ou WhatsApp. Os canais seguem só como preferência salva.
- Critérios e pesos reais do matching: os pesos atuais são portados como estão e continuam sendo pergunta em aberto, não decisão.
- Telas, fluxos ou regras novas. Mudanças de texto, layout ou visual em relação ao protótipo aprovado.
- Deploy na Vercel e configuração de CI.
- Remoção da pasta `prototipo/` (fica para uma change posterior, quando as telas novas estiverem conferidas).
- Troca das fotos do Unsplash pelas reais e decisão sobre o nome definitivo da marca.

## Impacto

- **Código:** estrutura nova em `src/` (`domain/`, `application/`, `infrastructure/mock/`, `app/`, `components/`); protótipo movido para `prototipo/`.
- **Dependências novas:** `next`, `react`, `react-dom`, `typescript`, `tailwindcss`, componentes shadcn/ui (Radix), `lucide-react`, `zod`, `react-hook-form`, `vitest`. Node 20.9 ou superior (a máquina tem 20.20).
- **Testes:** passam de `node --test` para `vitest`; a regra de tarefas da config muda junto.
- **Assets:** `assets/` vai para `public/` (fotos, hero, ícone, fontes Figtree).
- **Dados salvos:** demonstrações guardadas no `localStorage` do protótipo não são migradas; a chave muda e o app novo começa dos dados iniciais.
