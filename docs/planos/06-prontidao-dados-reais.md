# Plano 6: prontidão para dados reais

**Objetivo:** fechar o que impede o sistema de receber dados de pessoas reais: abuso do formulário público, exclusão de conta e as pendências da LGPD.
**Depende de:** planos 2 e 4.
**Parte não é código:** papéis, contratos e encarregado são decisões do usuário, com apoio jurídico. As skills `lgpd-skills:*` ajudam a montar os documentos.

## A. Código

1. **Proteção do envio de interesse.** `enviar_interesse` aceita chamadas de qualquer visitante, e nada impede robôs de encherem o painel das ONGs.
   - *Decidir:* Cloudflare Turnstile verificado numa Edge Function antes da RPC (recomendado), limite por IP no banco, ou os dois.
   - *Verificar:* teste da Edge Function recusando token inválido; a RPC direta deixa de aceitar `anon`.
2. **Exclusão de conta da organização.** Função `excluir_organizacao()` e ação em Ajustes, com confirmação. Definir o destino de animais, interessados, lares e adoções (apagar ou anonimizar o que precisa ficar). A conta em `auth.users` sai por Edge Function com chave de serviço, nunca pelo navegador.
   - *Verificar:* teste com duas organizações: excluir A não toca em B, e nada de A sobra em leitura pública ou da rede.
3. **Textos de demonstração.** Sem o mock, tirar os avisos de "dados fictícios" de `/privacidade`, do interesse e do cadastro. Se o plano 2 já fez isso, só conferir.

## B. Documentos e processos (`.lgpd/gaps.md`)

| Item | Entregável |
|---|---|
| Responsável pelo serviço e encarregado ou canal | Publicado em `/privacidade` |
| Papéis ONG × ViraLar (controlador/operador) | Termo de uso para organizações, aceito no cadastro |
| Pedidos de acesso, correção e exclusão | Processo escrito: quem recebe, prazo, como executa |
| Registro das operações de tratamento | `.lgpd/` (skill `lgpd-ropa`) |
| Plano de resposta a incidentes | `.lgpd/` (skill `lgpd-incident-response`) |
| Contratos Supabase, Vercel e SMTP | Conferidos, com região e transferência internacional anotadas |
| Decisões provisórias (180 dias, base legal, 18 anos) | Confirmadas com organizações e jurídico |

## Pronto quando

A seção "Antes de receber dados reais" do `.lgpd/gaps.md` sem itens abertos, ou com cada item aberto aceito por escrito pelo usuário.
