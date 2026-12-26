# Tarefas

Cada tela termina com conferência lado a lado com `prototipo/` em 1280 px e 390 px. Os testes rodam com `npm test` (Vitest); a regra da config que cita `node --test` é atualizada na tarefa 1.5.

## 1. Preparação

- [x] 1.1 Mover `*.html`, `js/`, `css/` e `tests/regras.test.js` para `prototipo/` e copiar `assets/` para `prototipo/assets/`; verificar que `python3 -m http.server` dentro de `prototipo/` abre vitrine e painel como antes e que `node --test prototipo/tests/regras.test.js` passa
- [x] 1.2 Criar o app Next.js (App Router, TypeScript, `src/`, ESLint) na raiz com versão compatível com Node 20.9+, `engines.node` no `package.json` e `.gitignore` com `.env*`, `.next/` e `node_modules/`; verificar que `npm run build` e `npm run dev` funcionam com uma página vazia
- [x] 1.3 Instalar Tailwind v4 e inicializar shadcn/ui; levar os tokens de `prototipo/css/base.css` para `src/app/globals.css` e o `@theme`, com Figtree via `next/font/local` e `lucide-react`; verificar numa página de teste temporária que cores, raios e fonte batem com o protótipo e apagar a página em seguida
- [x] 1.4 Configurar Vitest (`npm test`) com ambiente `node` para `tests/unit` e `tests/integration` e `jsdom` para testes de componente; verificar com um teste trivial que passa e depois é removido
- [x] 1.5 Atualizar `openspec/config.yaml`: fase atual (Next.js com dados mockados, Supabase ainda fora), regra de testes com Vitest em `tests/` e orientação de `apply` para rodar `npm test`; verificar com `openspec validate migrar-telas-para-nextjs`
- [x] 1.6 Copiar `assets/animais`, `hero.jpg` e `icone.svg` para `public/` e `assets/fontes` para `src/app/fontes/`; verificar que `/animais/06.jpg` e `/hero.jpg` abrem no `npm run dev`

## 2. Domínio

- [x] 2.1 Criar `src/domain/tipos.ts` (Organização, Animal, Lar, Solicitação, Perfil, Movimentação, Notificação, Adoção, níveis, status, etapas) e `rotulos.ts` com os mapas de `dominio.js` (ESPECIES, PORTES, STATUS, NIVEIS, ETAPAS…); verificar com `tsc --noEmit`
- [x] 2.2 Portar `faixaIdade`, `textoIdade`, `diasDesde`, `normalizar`, `estaNaVitrine`, `podeVer` e `filtrarAnimais` para `src/domain/`; portar para `tests/unit/` os testes de visibilidade e de busca sem acento e verificar que passam
- [x] 2.3 Portar `calcularCompatibilidade` e `classificarNota` com os mesmos pesos, teto 35 e faixas; portar os testes de nota 100 e de teto com crianças e verificar que passam
- [x] 2.4 Portar `ocupacaoDoLar`, `motivoParaNaoReceber`, `indicadoresDaRede` e `contarFunil`; portar os testes de indicadores (organização nova vazia, adoção no mês atual) e verificar que passam

## 3. Camada de dados mockada

- [x] 3.1 Portar `dados.js` para `src/infrastructure/mock/dados-iniciais.ts` com fotos em `/animais/NN.jpg` e links de notificação em `/painel/...`; verificar com teste que a vitrine inicial tem 15, 8 e 12 animais por organização
- [x] 3.2 Definir em `src/application/` os contratos assíncronos dos repositórios e da sessão e a classe `ErroDeUso`; verificar com `tsc --noEmit`
- [x] 3.3 Implementar no adaptador mock o núcleo de estado (carregar, gravar com cópia, recuperação de dado ilegível, relógio injetado) e a sessão (entrar, entrar com e-mail, sair, cadastrar organização, salvar organização, recomeçar); portar os testes de armazenamento cheio e de e-mail repetido e verificar que passam
- [x] 3.4 Implementar operações de animais e lares (salvar, status, nível, mover para lar, excluir com limpeza de notificações no formato novo, salvar lar) com isolamento; portar os testes de recusa por outra organização e de lar cheio ou espécie não aceita e verificar que passam
- [x] 3.5 Implementar operações de interesse e adoção (enviar interesse, mover, anotar, encerrar, registrar adoção, devolução) e de rede (oferecer ajuda, notificações, favoritos); portar os testes de entrega só à dona, interesse repetido, adoção encerrando as outras e solicitação encerrada mantendo o animal, e verificar que passam
- [x] 3.6 Criar esquemas Zod em `src/application/esquemas/` com as regras e mensagens do protótipo e validá-los também no adaptador antes de gravar; testar um caso válido e um inválido por esquema
- [x] 3.7 Criar `DadosProvider` e hooks de leitura que releem após cada alteração e tratam erro inesperado com mensagem genérica e `console.error`; testar com Testing Library que uma alteração atualiza o hook e que um erro inesperado não expõe o detalhe
- [x] 3.8 Conferir a paridade: os 20 cenários de `prototipo/tests/regras.test.js` existem com o mesmo nome em `tests/` e `npm test` passa

## 4. Componentes compartilhados

- [x] 4.1 Adicionar os componentes shadcn necessários (Button, Dialog, AlertDialog, Select, Checkbox, RadioGroup, Tabs, Sonner, Tooltip) e ajustar as variantes ao visual do protótipo; verificar numa página de teste temporária, removida em seguida
- [x] 4.2 Criar componentes de exibição: foto, selo e nome da organização, etiqueta de status, etiqueta de nota, estado vazio, lista de critérios e campos de perfil reaproveitáveis; verificar contra o protótipo na primeira tela que os usar

## 5. Telas públicas

- [x] 5.1 Layout público com topo (Entrar ou Meu painel, menu móvel), rodapé e link "Ir para o conteúdo"; verificar com e sem sessão
- [x] 5.2 Vitrine `/`: hero, barra da rede, filtros, busca, ordenação, favoritos, "Mostrar mais", "Como funciona" e chamada para ONGs; filtros sincronizados com `searchParams`; teste de componente para restaurar filtros do endereço e conferência visual
- [x] 5.3 Página do animal `/animais/[id]` com galeria, rotina, convivência, saúde, organização, semelhantes e tela de "não está mais na vitrine"; verificar com Tonha e com Zeca (privado)
- [x] 5.4 Formulário de interesse `/animais/[id]/interesse` com React Hook Form + Zod, perfil trazido da sessão e confirmação; verificar envio aceito, interesse repetido e campos inválidos
- [x] 5.5 Encontrar meu par `/encontrar` com recálculo ao mudar campos, até 9 sugestões, motivos e contagem de impedidos; verificar contra o protótipo com o mesmo perfil
- [x] 5.6 Entrar `/entrar` (contas de demonstração e e-mail) e Criar ambiente `/cadastro`; verificar entrada como cada organização, e-mail desconhecido e e-mail já usado

## 6. Casca e telas do painel

- [x] 6.1 Layout `/painel` com guarda de sessão, menu lateral agrupado com contadores, barra superior com busca e sino, e "Sair ou trocar de conta"; teste de componente para o redirecionamento sem sessão e verificação manual do menu móvel
- [x] 6.2 Início `/painel` com pendências, interessados recentes, situação por status, últimas movimentações e primeiros passos para organização vazia; verificar com ONG Focinho Livre e com uma organização recém-criada
- [x] 6.3 Animais `/painel/animais` com contadores por status, busca, filtros e modos Mosaico e Lista com seletores de status e nível; verificar que Dora Meireles não vê animais das outras
- [x] 6.4 Formulário de animal (`novo` e `[id]/editar`) com fotos (seleção, arrastar, redução, capa, remoção, limite 5) e validação Zod; verificar cadastro novo, edição e arquivo inválido
- [x] 6.5 Ficha `/painel/animais/[id]` com abas, controles de status, nível e lar, exclusão com confirmação e versão de parceiro; verificar com Tonha (dona), Tigre visto por Dora e Zeca visto por Dora
- [x] 6.6 Lares `/painel/lares` com cartões, cadastro e edição em diálogo e "Levar animal"; verificar lar cheio, espécie não aceita e lar pausado
- [x] 6.7 Movimentações `/painel/movimentacoes` agrupadas por dia com filtro por tipo e Adoções `/painel/adocoes` com devolução; verificar devolução voltando o animal como Indisponível
- [x] 6.8 Interessados `/painel/interessados`: quadro por etapa com arrastar e soltar, seletor no cartão, filtro por animal e diálogos de registro de adoção e de encerramento; teste de componente para a troca de etapa pelo seletor e verificação manual do arrastar
- [x] 6.9 Ficha do interessado `/painel/interessados/[id]` com trilha, compatibilidade explicada, respostas, anotações, decisão e contato; verificar impedimento, reabertura e acesso por outra organização
- [x] 6.10 Rede `/painel/rede` com vitrine integrada, filtros e oferta de ajuda, e Notificações `/painel/notificacoes` com leitura individual e "Marcar todas como lidas"; verificar oferta de Caio para Tigre chegando à ONG Focinho Livre
- [x] 6.11 Compatibilidade `/painel/compatibilidade` com lista de animais e pares explicados, incluindo o atalho da ficha do animal; verificar contra o protótipo com a ONG Focinho Livre
- [x] 6.12 Indicadores `/painel/indicadores` com resumo, gráfico de adoções por mês empilhado por organização, dica, tabela alternativa e funis; verificar descrição acessível e adoção nova entrando no mês atual
- [x] 6.13 Ajustes `/painel/ajustes` com dados da organização, compartilhamento padrão, canais e "Recomeçar demonstração"; verificar que mudar o padrão não altera animais existentes e que recomeçar volta aos 35 da vitrine

## 7. Documentação e conferência final

- [x] 7.1 Reescrever `README.md`: como instalar e rodar (`npm install`, `npm run dev`, `npm test`), estrutura de `src/`, onde trocar a marca, limites (isolamento e guarda só no cliente, senha não conferida, e-mail e WhatsApp não enviam, pesos provisórios) e onde fica `prototipo/`; verificar seguindo o README do zero num clone limpo
- [x] 7.2 Percorrer o fluxo completo nas duas versões: cadastrar animal → vitrine → interesse → análise → registrar adoção → animal some da vitrine → indicadores; anotar e corrigir qualquer diferença de comportamento ou visual
- [x] 7.3 Rodar `npm run build`, `npm run lint`, `npm test` e `npm audit --audit-level=critical` sem erros; verificar que nenhum `console.error` aparece na navegação normal

## 8. Ajustes de privacidade (LGPD)

- [x] 8.1 Tirar contato das organizações e lar do animal das leituras públicas e da rede; testar com duas organizações
- [x] 8.2 Registrar versão e data do aviso de privacidade e separar a opção "outros animais", com retirada na ficha
- [x] 8.3 Excluir interessado e lar, guardar textos sem nome e apagar encerradas após 180 dias (prazo provisório); converter estados já salvos
- [x] 8.4 Página `/privacidade` com exclusão dos dados do navegador; conferir em 1280px e 390px

## Acompanhamento do fluxo

- Não fazer commit; aguardar aprovação do usuário.
- Arquivar a change depois da revisão do usuário.
- Abrir change própria para remover `prototipo/` quando a paridade estiver aprovada.
