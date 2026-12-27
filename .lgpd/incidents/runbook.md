# Plano de resposta a incidentes (rascunho)

Base: Art. 48 da LGPD e Res. CD/ANPD nº 15/2024. **Depende de revisão jurídica e de preencher os contatos.** Prazos e critérios devem ser conferidos no texto vigente da resolução antes do uso.

## Quem acionar

| Papel | Pessoa | Contato |
|---|---|---|
| Coordena a resposta | A definir | A definir |
| Encarregado ou canal | A definir | A definir |
| Jurídico | A definir | A definir |

Se os papéis de `ROPA.md` se confirmarem, a organização é controladora dos interessados e dos lares: ela decide sobre a comunicação e o ViraLar a avisa assim que souber.

## 1. Ao saber (primeiras horas)

1. Anote data, hora e fuso de quando se soube que dados pessoais foram afetados. O prazo conta daí.
2. Guarde evidências **antes** de reiniciar ou apagar: registros do banco, do Auth e das Edge Functions no Supabase, e os da Vercel. Eles expiram conforme o plano contratado.
3. Contenha:

| Suspeita | Contenção |
|---|---|
| Chave de serviço exposta | Trocar a chave no Supabase e publicar as funções de novo |
| Conta de organização invadida | Encerrar as sessões e trocar a senha pelo painel do Supabase Auth |
| Falha de isolamento entre organizações | Revogar o `execute` da função ou tirar o app do ar; corrigir com teste em `rls.test.ts` |
| Foto privada pública | Tirar o arquivo do bucket `vitrine` e conferir `fotos_a_conferir()` |
| Robôs enviando pedidos | Trocar a chave do Turnstile; em último caso, desligar `enviar-interesse` |
| Falha em fornecedor | Pedir relatório por escrito e a lista do que foi afetado |

## 2. Avaliar (até 24 horas)

- Quais dados, de quantas pessoas, de quais organizações? Há crianças, adolescentes ou idosos?
- Comunicar é obrigatório quando o incidente puder afetar de forma significativa os direitos das pessoas **e** envolver ao menos um destes: dados sensíveis; de crianças, adolescentes ou idosos; financeiros; de autenticação; protegidos por sigilo; em larga escala.
- Quem decide é o encarregado com o jurídico. Registre o motivo, inclusive quando a decisão for não comunicar.

## 3. Comunicar

| O quê | Prazo | Agente de pequeno porte |
|---|---|---|
| ANPD, pelo sistema de peticionamento dela | 3 dias úteis | 6 dias úteis, salvo risco à integridade das pessoas |
| Pessoas afetadas, uma a uma e em linguagem simples | 3 dias úteis | 6 dias úteis, com a mesma exceção |
| Complemento à ANPD | 20 dias úteis | 40 dias úteis |

Se não der para avisar uma a uma, publique o aviso no site por pelo menos 3 meses.

## 4. Depois

- Corrigir a causa com um teste que falharia antes da correção.
- Registrar **todo** incidente em `.lgpd/incidents/log.md`, comunicado ou não, e guardar por 5 anos. O registro não leva nome nem contato de pessoas.
- Treinar o plano uma vez por ano com um caso inventado.
