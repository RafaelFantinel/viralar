-- Quem pode ler e escrever o quê. Ver design.md, decisão 3:
-- leitura dos próprios dados por RLS; toda escrita e toda leitura que cruza organizações por funções.

-- Ajudantes fora do schema exposto pela API: não viram RPC.
create schema interno;
grant usage on schema interno to anon, authenticated;

create function interno.org_da_conta() returns text
language sql stable security definer set search_path = ''
as $$ select org_id from public.membros where usuario_id = auth.uid() $$;

-- Erro de regra: o adaptador reconhece o hint e mostra a mensagem como está.
create function interno.recusar(mensagem text) returns void
language plpgsql volatile set search_path = ''
as $$ begin raise exception using message = mensagem, errcode = 'P0001', hint = 'erro_de_uso'; end $$;

create function interno.exigir_org() returns text
language plpgsql stable security definer set search_path = ''
as $$
declare org text := interno.org_da_conta();
begin
  if org is null then perform interno.recusar('Entre na sua conta para continuar.'); end if;
  return org;
end $$;

revoke all on function interno.org_da_conta(), interno.exigir_org(), interno.recusar(text) from public;
grant execute on function interno.org_da_conta(), interno.exigir_org(), interno.recusar(text) to anon, authenticated;

-- Nenhuma escrita direta nas tabelas, e visitantes não leem nenhuma tabela.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
revoke select on public.historico_adocoes from authenticated;

-- Tabelas criadas depois também nascem fechadas.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

alter table public.organizacoes enable row level security;
alter table public.organizacoes_contato enable row level security;
alter table public.membros enable row level security;
alter table public.lares enable row level security;
alter table public.animais enable row level security;
alter table public.solicitacoes enable row level security;
alter table public.movimentacoes enable row level security;
alter table public.notificacoes enable row level security;
alter table public.adocoes enable row level security;
alter table public.historico_adocoes enable row level security;

-- (select ...) faz o Postgres calcular a organização uma vez por consulta, e não por linha.
create policy "a propria organizacao" on public.organizacoes for select to authenticated using (id = (select interno.org_da_conta()));
create policy "o proprio contato" on public.organizacoes_contato for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "a propria conta" on public.membros for select to authenticated using (usuario_id = (select auth.uid()));
create policy "da organizacao" on public.lares for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "da organizacao" on public.animais for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "da organizacao" on public.solicitacoes for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "da organizacao" on public.movimentacoes for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "da organizacao" on public.notificacoes for select to authenticated using (org_id = (select interno.org_da_conta()));
create policy "da organizacao" on public.adocoes for select to authenticated using (org_id = (select interno.org_da_conta()));
-- historico_adocoes: sem política, só as funções de indicadores leem.
