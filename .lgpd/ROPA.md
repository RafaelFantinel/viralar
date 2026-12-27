# Registro das operações de tratamento (rascunho)

Art. 37 da LGPD. Montado em 27/12/2026 a partir do código e das migrações. **Não publicado:** depende de revisão jurídica e das definições marcadas com "a definir".

- **Responsável pelo serviço:** a definir.
- **Encarregado ou canal de atendimento:** a definir.
- **Enquadramento como agente de pequeno porte (Res. CD/ANPD nº 2/2022):** a definir. Muda prazos e o formato deste registro.
- **Papéis:** a divisão abaixo é a hipótese de `gaps.md`, ainda sem contrato que a sustente.

## I. ViraLar como controlador (hipótese)

| | C1. Contas das organizações | C2. Vitrine e rede | C3. Segurança do formulário |
|---|---|---|---|
| Finalidade | Dar acesso ao painel e identificar quem publica | Mostrar animais e quem é responsável por eles | Impedir envio por robôs |
| Titulares | Responsáveis por ONGs, protetores | Protetores que usam o próprio nome | Quem envia interesse |
| Dados | Nome da organização, responsável, e-mail, WhatsApp, cidade, UF, senha (guardada como hash pelo Supabase Auth) | Nome, tipo, cidade, UF e apresentação | IP e dados técnicos do navegador, lidos pela Cloudflare; o ViraLar recebe só um token, que não guarda |
| Origem | A própria pessoa | A própria pessoa | Coleta automática |
| Base legal | A definir; hipótese: execução de contrato (Art. 7º, V) | A definir | A definir; se for legítimo interesse (Art. 7º, IX), exige avaliação própria |
| Quem recebe | Supabase; Resend | Público; Supabase; Vercel | Cloudflare |
| Guarda | Até a organização excluir a conta | Até a organização excluir a conta ou mudar o texto | Conforme a Cloudflare (a conferir) |

## II. ViraLar como operador das organizações (hipótese)

| | O1. Pedidos de adoção | O2. Adoções | O3. Lares temporários |
|---|---|---|---|
| Finalidade | A organização analisar o pedido e entrar em contato | Histórico do animal e acompanhamento | Saber quem pode receber animais |
| Titulares | Interessados, maiores de 18 por declaração | Adotantes | Pessoas que oferecem lar |
| Dados | Nome, e-mail, WhatsApp, cidade, moradia, rotina, se há crianças ou outros animais em casa, mensagem, anotações da organização, versão e data do aviso lido | Os do pedido, data e observações da adoção | Nome, WhatsApp, bairro, cidade, capacidade, observações |
| Origem | A própria pessoa | A própria pessoa e a organização | A organização, que deve avisar a pessoa |
| Base legal | Do controlador; hipótese: procedimentos preliminares a contrato (Art. 7º, V). Uso para outros animais depende de opção separada | Do controlador; a definir | Do controlador; a definir |
| Quem recebe | Só a organização dona do animal; Supabase | Só a organização; Supabase | Só a organização; Supabase |
| Guarda | 180 dias depois de encerrado sem adoção (provisório) | Enquanto a organização mantiver o animal e a conta | Até a organização excluir |

**Dados sensíveis:** nenhum é pedido. Campos livres podem recebê-los; os formulários orientam a não incluir saúde nem dados de crianças.
**Decisão automatizada (Art. 20):** a nota de compatibilidade só ordena e explica; quem decide é uma pessoa da organização.

## Fornecedores

| Fornecedor | O que faz | Região | A conferir |
|---|---|---|---|
| Supabase | Banco, contas, fotos e funções | Banco e fotos em São Paulo (`sa-east-1`) | Contrato, suporte fora do Brasil, onde as Edge Functions rodam |
| Vercel | Hospeda o site; recebe IP e dados de acesso | A conferir | Contrato, região, transferência internacional |
| Cloudflare (Turnstile) | Verificação contra robôs | Rede global | Contrato, papel (operador ou controlador), transferência internacional |
| Resend | E-mails de conta e avisos às organizações; recebe o e-mail da organização | Empresa dos Estados Unidos | Contrato, transferência internacional, por quanto tempo guarda os envios |

## Medidas de segurança no código

- Isolamento por RLS e escrita só por funções do banco (`tests/integration/supabase/rls.test.ts`).
- Original das fotos em bucket privado; cópia pública só de animais na vitrine.
- Chave de serviço só nas Edge Functions, que registram a mensagem do erro e nunca o corpo do pedido.
- Senha mínima de 8, confirmação de e-mail e respostas que não revelam quem tem conta.
- Exclusão diária de pedidos vencidos e exclusão completa da conta da organização.

## Quando atualizar

Campo novo com dado pessoal, finalidade nova, fornecedor novo ou mudança de prazo.
