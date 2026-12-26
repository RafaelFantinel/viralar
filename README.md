# ViraLar (nome provisório)

Rede colaborativa de adoção: ONGs e protetores independentes cadastram seus animais, escolhem o que compartilhar e acompanham os interessados. Esta versão roda em Next.js com dados fictícios guardados no navegador. Não há servidor nem banco.

## Rodar

Precisa de Node 20.9 ou mais novo. No Node 20, o `npm install` avisa `EBADENGINE` para pacotes que o ESLint usa por baixo (`hashery`, `hookified`); o aviso pode ser ignorado, o lint funciona.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest: regras, repositório e componentes
npm run lint
npm run build    # build de produção; depois, npm start
```

O painel fica em `/entrar`, com três contas de demonstração: ONG Focinho Livre, Dora Meireles e Caio Brandão. Entre em mais de uma para ver que cada uma só enxerga os próprios dados. O que você faz fica salvo no `localStorage` (chave `viralar:v2`). Para voltar aos dados iniciais, use Ajustes > Recomeçar demonstração.

## Estrutura de `src/`

| Pasta | Papel |
|---|---|
| `domain/` | Regras puras, sem React: tipos, visibilidade, filtros, compatibilidade, sugestões, pendências, indicadores, textos. Também guarda a marca (`marca.ts`). |
| `application/` | Portas assíncronas do repositório (`portas.ts`) e esquemas Zod dos formulários (`esquemas/`). |
| `infrastructure/mock/` | Repositório que implementa as portas sobre o `localStorage`, com os dados iniciais e o isolamento por organização. |
| `components/dados/` | `ProvedorDados` e os hooks `useConsulta` e `useAcao`, que ligam as telas ao repositório. |
| `components/comum/`, `publico/`, `painel/` | Componentes compartilhados e as telas da vitrine e do painel. |
| `components/ui/` | Os poucos componentes do shadcn em uso: botão, diálogo e avisos. |
| `app/` | Rotas do App Router: `(publico)/` para a vitrine, `painel/` para a área das organizações. |

Os testes ficam em `tests/`: `unit/` para as regras, `integration/` para o repositório e `componentes/` para as telas.

## Trocar a marca

Mude `MARCA` em `src/domain/marca.ts`. Títulos das abas, cabeçalhos e textos leem dali.

## Limites desta versão

- O isolamento entre organizações e a guarda do painel rodam só no navegador. Qualquer pessoa com acesso ao `localStorage` vê tudo. Numa versão real, isso precisa ser garantido no servidor.
- A senha não é conferida nem guardada. E-mail e WhatsApp não enviam nada.
- Os pesos da compatibilidade são provisórios e precisam ser validados com quem faz adoção. A nota ordena e explica; a decisão é sempre da organização.
- Todos os dados são fictícios.

## Protótipo original

O protótipo em HTML, CSS e JavaScript puros, que serviu de referência visual e de comportamento, continua em `prototipo/`:

```bash
cd prototipo && python3 -m http.server 8000   # http://localhost:8000
node --test prototipo/tests/                  # na raiz do projeto
```

## Créditos

Fotos: Unsplash. Ícones: Lucide (ISC). Fonte: Figtree (OFL).
