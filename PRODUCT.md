# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Next.js (App Router), React e TypeScript, com Tailwind e componentes no padrão shadcn/ui. Supabase em São Paulo cuida de contas, banco (Postgres com RLS), fotos e funções. Vercel hospeda o app, Cloudflare Turnstile barra robôs no envio de interesse e Resend manda os e-mails. Versões e arquitetura em `AGENTS.md`.

**Situação em 2026-12-27:** funciona de ponta a ponta em homologação, com dados de teste. Ainda não há produção; o que falta está em `docs/planos/07-implantacao.md` e `.lgpd/gaps.md`.

## Users
- **ONGs e protetores independentes**: administram animais, lares temporários e interessados, cada um no seu próprio ambiente. Nesta fase, cada organização tem uma conta só.
- **Adotantes**: procuram um animal na vitrine pública e enviam um formulário de interesse. Não têm conta e precisam ter 18 anos ou mais.

## Product Purpose
Reunir em uma única vitrine os animais de várias organizações independentes, sem misturar a gestão delas. Dá certo quando o fluxo cadastro → vitrine → interesse → análise → adoção funciona do começo ao fim.

## Positioning
Rede colaborativa de adoção: cada organização tem ambiente isolado e escolhe, animal por animal, o que compartilha.

## Operating Context
Fluxo principal: a organização cadastra o animal e escolhe o compartilhamento; se estiver disponível e na vitrine, qualquer pessoa pode vê-lo; alguém demonstra interesse; a organização recebe um aviso e analisa; se aprovar, registra a adoção e o animal sai da vitrine; se não, encerra a solicitação. Se a adoção não der certo, a organização registra a devolução.

A vitrine e a página do animal precisam funcionar bem no celular e abrir rápido em rede lenta.

## Capabilities and Constraints
**Organização**
- Conta com e-mail confirmado e senha; recuperação de senha e exclusão da conta com tudo o que é dela.
- Animais com fotos, status, lares temporários e histórico de movimentações.

**Conexão**
- Vitrine pública com busca e filtros por espécie, porte, idade, sexo, cidade, organização e convívio; favoritos; página do animal; formulário de interesse.
- Quadro de interessados por etapa, registro de adoção e de devolução.
- Rede entre organizações: ver os animais compartilhados e oferecer ajuda.

**Inteligência**
- "Encontrar meu par", para o adotante, e compatibilidade no painel, sempre com os motivos da nota.
- Notificações no painel e por e-mail. O e-mail leva só contagens, nunca dados de pessoas ou animais.
- Indicadores da rede, só com números somados.

**Regras confirmadas**
- Compartilhamento em três níveis por animal: Privado, Rede, Vitrine pública.
- Só a organização dona do animal vê e aprova as solicitações dele.

**Limites atuais**
- WhatsApp é só uma preferência salva: nada é enviado.
- Sem domínio próprio, os e-mails só chegam ao endereço de teste.
- Não há pagamentos nem doações.

**Em aberto**
- Critérios e pesos reais da compatibilidade, a validar com quem faz adoção.
- Várias pessoas na mesma organização.
- Responsável pelo serviço, canal de atendimento e revisão jurídica dos prazos e textos de privacidade.

## Brand Commitments
- Nome provisório: **ViraLar** (proposta; o usuário ainda não tem nome). Disponibilidade da marca não verificada.
- As telas de referência enviadas (PetCare, PawMatch, painel de abrigo, Fixoria) valem para estrutura e também para o visual (confirmado).

## Evidence on Hand
Nenhum dado real. As organizações, pessoas, animais e números de exemplo são fictícios, e só entram no banco local e no de homologação. As fotos vêm do Unsplash e devem ser trocadas pelas reais. Não inventar depoimentos nem resultados.

## Product Principles
1. O ambiente é da organização; a vitrine é de todos.
2. Compartilhar é sempre uma escolha explícita, por animal.
3. O matching explica e sugere; quem decide é a organização.
4. Dados do interessado só chegam a quem vai analisá-los.
5. Guardar o mínimo: pedidos encerrados sem adoção são apagados depois de 180 dias (prazo provisório).
