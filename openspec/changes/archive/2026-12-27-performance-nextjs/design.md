## Context

As escritas saem do navegador direto para o Supabase; não há Server Actions de dados. O plano original (`docs/performance-nextjs.md`) é anterior ao proxy e ao Storage.

## Medição

390 px, CPU 4x mais lenta, 1,6 Mbps com 150 ms de latência, mediana de 5 visitas, build local.

| Página | | Antes | Depois |
|---|---|---|---|
| Inicial | Animais na tela | 3,1 s | 0,2 s |
| Inicial | LCP (foto do topo) | 1,1 s | 1,1 s |
| Inicial | CLS | 0,022 | 0,000 |
| Perfil | Conteúdo na tela | 3,1 s | 0,8 s |
| Perfil | LCP (foto do animal) | 4,3 s | 2,6 s |
| Perfil | CLS | 0,500 | 0,034 |

## Decisions

1. **HTML guardado mais conferência ao abrir.** O servidor entrega a última leitura e o `useConsulta` lê o banco em seguida, como antes. Um HTML atrasado se corrige sozinho, e a lógica de filtros e favoritos não muda.
2. **Uma etiqueta só, `vitrine`,** em vez de uma por animal, por organização e por prazo. O perfil mostra animais parecidos e o nome da organização, então quase toda mudança afeta várias páginas. `cacheLife("minutes")` é o limite se a renovação falhar.
3. **Renovação no adaptador, por `vitrineMudou()`,** que as escritas de visibilidade já precisavam chamar por causa das fotos. A Server Action chega pelo contexto, então a infraestrutura não depende de `src/app`.
4. **A Server Action não confere sessão.** Ela não lê nem grava dados, e é chamada depois de excluir a conta, quando a sessão já não vale. O pior abuso é forçar leituras que qualquer visitante já pode fazer.
5. **Id fora da vitrine não é consultado nem guardado:** a lista em cache responde antes.
6. **`agora` vem com a leitura.** O Next não aceita `Date.now()` ao pré-renderizar, e "Espera há..." divergiria na hidratação.

## Itens do plano que não entraram

- **Primeiros cartões sem lazy:** o LCP da inicial é a foto do topo; os cartões ficam abaixo dela.
- **`router.prefetch("/painel")` em Entrar:** sem sessão, o proxy responde 307 para Entrar, e adiantar isso só guardaria o redirecionamento.
- **`fetchPriority` na foto do perfil:** medido, sem diferença.
- **Indicadores da rede:** só contas podem lê-los. Guardá-los para todos exigiria abri-los a visitantes.
- **Streaming no painel:** as páginas já saem estáticas e os dados vêm do navegador, sob RLS.

## Risks / Trade-offs

- [O build depende do banco] → é melhor parar do que publicar uma vitrine vazia. O plano gratuito do Supabase pausa por inatividade.
- [Mudança direto no banco não renova] → vale o prazo de um minuto, e a tela confere ao abrir.
