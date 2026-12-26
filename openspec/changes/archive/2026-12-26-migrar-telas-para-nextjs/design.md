# Design

## Contexto

O protótipo aprovado (ver proposal.md, Por quê) tem cerca de 2.400 linhas em JS puro, organizadas em quatro camadas que já separam bem as responsabilidades:

| Protótipo | Papel | Destino |
|---|---|---|
| `js/dados.js` | dados fictícios, `App.MARCA` | `src/infrastructure/mock/dados-iniciais.ts` |
| `js/dominio.js` | regras puras (visibilidade, filtros, compatibilidade, lares, indicadores) | `src/domain/` |
| `js/estado.js` | ações, isolamento, persistência em `localStorage` | `src/infrastructure/mock/` atrás de contratos em `src/application/` |
| `js/ui.js`, `js/publico/`, `js/painel/` | componentes e telas renderizados por string HTML | `src/components/` e `src/app/` |

Restrições que pesam no desenho:

- A demonstração precisa funcionar por navegador, como hoje: cada pessoa que revisa tem os seus dados, sem conflito com outras.
- O backend real (Supabase com RLS) vem depois; o que fizermos agora não pode obrigar a reescrever as telas quando ele chegar.
- Node 20.20 na máquina, então o Next.js precisa ser uma versão que rode no Node 20.9 ou superior.
- O visual deve ficar igual ao protótipo. `prototipo/` fica no repositório como referência lado a lado.

## Objetivos e não objetivos

**Objetivos:**
- Paridade de comportamento e de visual com o protótipo, tela por tela (specs desta change).
- Contrato de dados assíncrono e tipado, com um adaptador mock hoje e um adaptador Supabase amanhã.
- Regras de domínio em TypeScript puro, sem React nem armazenamento, cobertas por Vitest.

**Não objetivos:**
- Renderização no servidor dos dados da demonstração. Os dados vivem no navegador nesta fase (ver Decisão 2).
- Testes de ponta a ponta com navegador (Playwright). A conferência visual é manual, contra `prototipo/`.
- Internacionalização. Tudo segue em português do Brasil.

## Decisões

### 1. Next.js App Router com TypeScript em `src/`

Estrutura, seguindo as camadas do protótipo:

```
src/
  domain/           # tipos e regras puras: visibilidade, filtros, compatibilidade, lares, indicadores, rótulos
  application/      # contratos (portas) dos repositórios, erros de uso, casos de uso finos
  infrastructure/
    mock/           # dados iniciais, repositório em localStorage, sessão mock
  components/
    ui/             # shadcn/ui gerados (Button, Dialog, Select, Checkbox, Tabs, Toast…)
    publico/        # topo, rodapé, cartão público, barra da rede, filtros
    painel/         # casca (menu + barra), cabeçalho, miniatura, etiquetas, quadro de etapas
  app/
    (publico)/      # layout com topo e rodapé
    painel/         # layout com casca e guarda de sessão
tests/
  unit/             # regras de domínio
  integration/      # repositório mock: isolamento, atomicidade, fluxo de adoção
```

**Alternativa considerada:** Pages Router. Descartado porque o App Router é o padrão atual e o que o Supabase SSR suporta melhor na etapa seguinte.

### 2. Dados mockados no navegador, atrás de um contrato assíncrono

`src/application/` define interfaces como `RepositorioAnimais`, `RepositorioSolicitacoes`, `RepositorioLares`, `RepositorioOrganizacoes`, `Sessao`, todas com métodos `async`. O adaptador `infrastructure/mock` implementa essas interfaces com o mesmo algoritmo de `estado.js`: cópia do estado (`structuredClone`), aplica a operação, grava em `localStorage` e só então troca o estado em memória. O isolamento (`buscarProprio`, `orgLogada`) fica dentro do adaptador, não nas telas.

As telas consomem os repositórios por um `DadosProvider` (contexto React) e hooks finos (`useAnimaisDaOrg`, `useVitrine`…). Depois de cada alteração o provider incrementa uma versão e os hooks releem, o que equivale ao `App.renderizar()` de hoje.

**Por quê:** mantém a demonstração por navegador (requisito de persistência), funciona em hospedagem estática e deixa a troca para Supabase restrita a um adaptador novo.

**Alternativas consideradas:**
- *Mock no servidor (Route Handlers ou Server Actions com estado em memória).* Fica mais perto da arquitetura final, mas o estado seria compartilhado entre todos os visitantes e se perderia a cada reinício ou instância serverless. Quebraria o requisito de demonstração por navegador.
- *MSW interceptando `fetch`.* Adiciona uma API HTTP fictícia que o Supabase não vai usar (o cliente do Supabase fala com PostgREST). Seria camada a mais sem ganho.

**Consequência:** as páginas que leem dados são Client Components. Layouts, metadados e estrutura estática continuam Server Components. Quando o Supabase entrar, as leituras públicas podem migrar para o servidor sem mudar o contrato.

### 3. Sessão mock e guarda do painel

A sessão (id da organização) fica no mesmo estado persistido, como hoje. O layout `app/painel/layout.tsx` é cliente e, sem sessão, chama `router.replace('/entrar')` antes de renderizar qualquer filho. Não usamos `middleware.ts` agora porque o middleware roda no servidor e não enxerga `localStorage`; ele entra junto com o Supabase Auth (cookies).

O perfil de "Encontrar meu par" continua em `sessionStorage` (chave `viralar:perfil`), como no protótipo.

### 4. Rotas

| Protótipo | Next.js |
|---|---|
| `index.html` | `/` |
| `animal.html?id=` | `/animais/[id]` |
| `interesse.html?id=` | `/animais/[id]/interesse` |
| `encontrar.html` | `/encontrar` |
| `entrar.html` | `/entrar` |
| `cadastro.html` | `/cadastro` |
| `painel.html#/inicio` | `/painel` |
| `#/animais`, `#/animais/novo`, `#/animais/:id`, `#/animais/:id/editar` | `/painel/animais`, `/painel/animais/novo`, `/painel/animais/[id]`, `/painel/animais/[id]/editar` |
| `#/lares`, `#/movimentacoes`, `#/adocoes`, `#/rede`, `#/compatibilidade`, `#/notificacoes`, `#/indicadores`, `#/ajustes` | `/painel/<mesmo nome>` |
| `#/interessados`, `#/interessados/:id` | `/painel/interessados`, `/painel/interessados/[id]` |

Os links das notificações (`#/interessados/s1`) passam a ser gravados como `/painel/interessados/s1`. Os dados iniciais são reescritos com o formato novo, e a limpeza de notificações em `excluirAnimal` passa a comparar com esse formato.

Filtros de tela que hoje vivem em variáveis de módulo (filtros de Animais, aba da ficha, animal filtrado em Interessados, animal escolhido em Compatibilidade) ficam em estado React local; os da vitrine ficam nos `searchParams` (spec de filtros no endereço).

### 5. Estilo: Tailwind v4 + shadcn/ui com os tokens do DESIGN.md

Os tokens de `css/base.css` (tinta, papel, fundo, linha, ação, raios, cores de organização e de status) viram variáveis CSS em `app/globals.css` e são mapeados no `@theme` do Tailwind; o tema do shadcn/ui (`--primary`, `--border`, `--radius`…) aponta para eles. Figtree é servida com `next/font/local` a partir dos `.woff2` atuais. Ícones com `lucide-react` (mesma família usada em `js/icones.js`).

A cor de cada organização continua dinâmica (`style={{ '--cor-org': org.cor }}`), porque organizações novas recebem cor em tempo de execução.

Componentes shadcn usados: Button (variantes refeitas para as do protótipo), Dialog (substitui `abrirDialogo`, inclusive nas confirmações perigosas, como no protótipo) e Sonner (substitui `avisar`). Onde o componente padrão divergir do visual aprovado, ajustamos as classes dele; o protótipo manda.

*Revisto durante a implementação:* Select, Checkbox, RadioGroup, Tabs e Tooltip do shadcn ficaram de fora. O protótipo usa `select`, `checkbox` e `radio` nativos com visual próprio (seta, fichas, cartões de opção), abas como botões com `aria-pressed` e a dica do gráfico só em CSS. Os equivalentes Radix mudariam a aparência aprovada e complicariam o registro no React Hook Form, sem ganho de acessibilidade sobre os nativos. Os controles nativos são estilizados com utilitários do Tailwind (`campo-texto`, `seta-select`, `foco-dentro`).

**Alternativa considerada:** levar `base.css`, `painel.css` e `publico.css` como CSS global. Mais rápido, mas foge da stack de destino (decisão do usuário).

### 6. Formulários com React Hook Form + Zod

Cada formulário (interesse, cadastro de organização, entrar, animal, lar, ajustes, registro de adoção, encerramento, oferta de ajuda) tem um esquema Zod em `src/application/esquemas/` com as mesmas regras e mensagens dos atributos `required`, `pattern`, `maxlength` e `data-vazio` do protótipo. O mesmo esquema valida de novo no adaptador antes de gravar, para que a regra não dependa só da tela.

### 7. Fotos

Upload e redução continuam no navegador: `File` → `createImageBitmap`/canvas → JPEG 0,8 com lado máximo 800 px → data URL guardada no animal. Fotos dos dados iniciais passam a ser `/animais/NN.jpg` em `public/`. Usamos `<img>` comum para data URLs e `next/image` para as fotos estáticas.

### 8. Testes com Vitest

- `tests/unit/`: regras de `domain/` (compatibilidade, filtros, visibilidade, faixas de idade, lares, indicadores).
- `tests/integration/`: o adaptador mock com um armazenamento em memória, cobrindo isolamento, atomicidade com armazenamento cheio e o fluxo interesse → adoção.
- Os 20 testes de `tests/regras.test.js` são portados com os mesmos nomes `should_..._when_...`, para conferir a paridade um a um.
- Testes de componente (Testing Library) só onde há lógica de tela que não está no domínio: filtros da vitrine no endereço, guarda do painel, troca de etapa no quadro.

O relógio é injetado no adaptador (como `relogio` hoje), para que os testes sejam determinísticos.

### 9. Mover o protótipo

`*.html`, `js/`, `css/` e `tests/regras.test.js` vão para `prototipo/` com `mv` (o diretório não é um repositório git hoje). `.impeccable/` fica na raiz, porque é metadado da ferramenta de design e não do protótipo. `assets/` é copiado para `public/` e também fica em `prototipo/assets/`, para o protótipo continuar abrindo sozinho. `DESIGN.md` e `PRODUCT.md` ficam na raiz.

## Riscos e trade-offs

- **[Diferença visual sutil entre Tailwind/shadcn e o CSS aprovado]** → cada tarefa de tela termina com comparação lado a lado com `prototipo/` em 1280 px e 390 px; divergências são corrigidas antes de seguir.
- **[Hidratação: o servidor não conhece o `localStorage`]** → o provider só lê os dados no cliente e as páginas mostram um esqueleto até carregar; nenhuma página renderiza dados de demonstração no servidor.
- **[Tudo cliente agora, migração para servidor depois]** → o contrato assíncrono isola as telas da fonte; a migração para Server Components fica concentrada nas páginas públicas e é assunto da change do Supabase.
- **[Guarda do painel só no cliente]** → aceitável porque não há dado real; está registrado no README como limite, junto com o isolamento simulado.
- **[`localStorage` com cerca de 5 MB]** → mantém a redução de fotos e o erro "Não há espaço…", como hoje.
- **[Next.js e Node 20]** → fixar a versão do Next.js no `package.json` e declarar `engines.node >= 20.9`.
- **[Muitas dependências novas]** → só as listadas na proposta; componentes shadcn entram um a um, conforme a tela precisar.

## Plano de migração

1. Mover o protótipo para `prototipo/` e conferir que ele ainda abre de lá.
2. Criar o app Next.js na raiz, com Tailwind, shadcn/ui, Vitest e os tokens.
3. Portar domínio e dados iniciais, com os testes portados passando.
4. Implementar o adaptador mock e o provider, com os testes de integração passando.
5. Telas públicas, depois casca do painel, depois cada tela do painel.
6. Atualizar `README.md` e `openspec/config.yaml`.

Volta atrás: como nada é apagado, basta remover o app e trazer `prototipo/` de volta para a raiz.

## Perguntas em aberto

- Critérios e pesos reais do matching continuam em aberto (ver PRODUCT.md); os atuais são portados como estão.
- Integrações de e-mail e WhatsApp continuam em aberto; os canais seguem só como preferência salva.
- Quando remover `prototipo/`: depois que a paridade for conferida, em change própria.
