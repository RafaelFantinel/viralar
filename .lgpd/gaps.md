# LGPD: decisões e pendências

Atualizado em 26/12/2026. As referências legais precisam de revisão jurídica.

## Decisões provisórias no código

| Decisão | Onde | Confirmar com |
|---|---|---|
| Solicitação encerrada é apagada após 180 dias; se ligada a uma adoção, fica | `src/domain/privacidade.ts` | Organizações e jurídico |
| Análise do pedido tratada como procedimento preliminar a contrato (Art. 7º, V) | Formulário de interesse | Jurídico |
| Uso para outros animais depende de opção separada e pode ser retirado | Formulário e ficha do interessado | Jurídico |
| Exclusão recusada com adoção em vigor | `src/infrastructure/mock/solicitacoes.ts` | Jurídico |
| Só maiores de 18 anos, por declaração | Formulário de interesse | Jurídico (avaliar também o ECA Digital) |

## Antes de receber dados reais

- [ ] Autenticação real e isolamento no servidor (RLS), com testes entre duas organizações. Exige change própria no OpenSpec.
- [ ] Apagar encerradas por rotina no servidor. Hoje isso só acontece quando o app abre no navegador.
- [ ] Cadastro sem revelar que um e-mail já tem conta: confirmar por e-mail. O login já não revela.
- [ ] Definir quem é o responsável pelo serviço, o encarregado ou canal de atendimento, e publicar em `/privacidade`.
- [ ] Trocar o texto de demonstração de `/privacidade`, do formulário de interesse e do cadastro.
- [ ] Processo para atender pedidos de acesso, correção e exclusão.
- [ ] Registro das operações de tratamento e plano de resposta a incidentes.

## Contratos

- [ ] **ONGs e protetores com o ViraLar:** definir os papéis. Hipótese: a organização é controladora dos interessados e lares; o ViraLar é operador deles e controlador das contas e da vitrine.
- [ ] **Supabase e Vercel:** conferir contrato de tratamento de dados, região e transferência internacional.
- [ ] **E-mail e WhatsApp:** avaliar o fornecedor antes de integrar.
