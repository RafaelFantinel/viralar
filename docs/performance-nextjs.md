# Plano de performance: renderização e cache do Next.js

Análise feita em 2026-12-26 sobre Next 16.5.3 (`cacheComponents` e `partialPrefetching` ligados). Nada foi implementado ainda.
Os ganhos são estimativas a partir do código e do build: meça antes e depois.

## Ponto de partida

- Rotas sem parâmetro saem estáticas (○); as com `[id]` saem como Partial Prerender (◐).
- O HTML pré-renderizado leva hero, "Como funciona", topo e rodapé. Os dados chegam depois, pelo `localStorage`, em `useConsulta`.
- Os dados são de cada navegador. **Não** pré-renderize vitrine ou perfil com `dados-iniciais.ts`: quem já alterou o estado veria dados errados e a hidratação divergiria.
- `'use cache'`, `cacheLife`, `cacheTag`, `updateTag`, `revalidateTag` e `generateStaticParams` só têm efeito quando houver dado no servidor (Supabase).
- Com `cacheComponents`, `export const revalidate` não é aceito; o equivalente ao ISR é `'use cache'` + `cacheLife`.

## Fase atual (mock no navegador)

Só vale se a demonstração continuar em uso por um tempo; o mock será descartado.

1. **Primeiros cartões da vitrine sem lazy.** Em `src/components/publico/vitrine.tsx`, passe `preguicosa={false}` para os 2 ou 3 primeiros `CartaoPublico`/`Foto`. Antes, confirme no DevTools em 390px que o LCP é um cartão (o hero móvel tem só `h-52`).
2. **Prefetch depois do login.** Em `entrar.tsx` e `cadastro.tsx`, `useEffect(() => router.prefetch("/painel"), [router])`: o `router.push` não tem prefetch automático.
3. **Mock fora do bundle inicial** (só se a medição mostrar peso). O layout raiz importa `criarRepositorioMock` de forma estática; um pedaço compartilhado de ~55 KB gzip leva mock, dados fictícios e Zod para todas as páginas. Carregue com `import()` num `useEffect` em `provedor-dados.tsx`; `repositorio: null` já é tratado como "carregando". Também tira o `JSON.parse` do `localStorage` (que cresce com fotos em data URL) do caminho da hidratação.

## Com o Supabase (na change que trouxer o backend)

Itens 1 a 3 entram juntos: cache sem invalidação não vai para produção.

1. **Vitrine pública em cache compartilhado.** Função com cliente **anônimo, sem cookies**, para o RLS entregar só o que está na vitrine:

   ```ts
   import { cacheLife, cacheTag } from "next/cache";

   export async function lerVitrinePublica() {
     "use cache";
     cacheLife("minutes");
     cacheTag("vitrine");
     const supabase = criarClienteAnonimo();
     return supabase.from("vitrine_publica").select("...");
   }
   ```

   A página passa os dados ao componente cliente, que continua filtrando e ordenando pelo `searchParams`. Favoritos ficam no cliente.

2. **Perfil do animal.** `'use cache'` por id com `cacheTag("vitrine", \`animal:${id}\`)` e `cacheLife("hours")`; `generateStaticParams` com os ids da vitrine; `generateMetadata` com a mesma função (hoje o título é trocado no cliente por `useTituloDaPagina`). Conferir como `generateStaticParams` vazio se comporta com `cacheComponents`.

3. **Invalidação nas Server Actions.**
   - Visibilidade muda (`registrarAdocao`, `registrarDevolucao`, `mudarStatus`, nível, `excluirAnimal`): `updateTag("vitrine")` e `updateTag(\`animal:${id}\`)`, para expirar na hora.
   - Edição de texto ou foto: `revalidateTag(tag, "max")`.
   - Centralize as chamadas num ponto do adaptador para nenhuma ação esquecer a tag.

4. **Organizações públicas** (nome, cor, cidade): `cacheLife("days")`, `cacheTag("organizacoes")`, invalidada em `salvarOrganizacao`.

5. **Indicadores agregados da rede**: `cacheLife("hours")`, `cacheTag("indicadores")`, `revalidateTag("indicadores", "max")` na adoção. O funil de cada organização é privado e fica fora.

6. **Painel: streaming, sem cache compartilhado.** Casca estática e cada bloco de dados num `<Suspense>` com `Carregando`. Nada de `'use cache'` em função que lê `cookies()` ou usa o cliente autenticado; `'use cache: private'` é experimental, fica de fora.

## Cuidados

- Cache compartilhado só com dado público (`estaNaVitrine`). `podeVer` depende de quem pergunta e dados de interessados nunca entram. Teste com duas organizações e um visitante sem login.
- O servidor deve revalidar a visibilidade ao receber um interesse, mesmo com a vitrine em cache.
- Com login real, a guarda do painel vai para o servidor (`proxy.ts` ou layout), e as rotas do painel ficam dinâmicas.
- Mudanças em `next.config.ts` (por exemplo, `images.formats` com AVIF) pedem aprovação antes, conforme o `AGENTS.md`.
