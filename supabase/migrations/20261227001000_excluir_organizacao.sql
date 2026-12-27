-- Exclusão da conta da organização. Tudo o que é dela sai em cascata a partir de organizacoes.

-- O texto de um aviso da rede cita o nome de quem o gerou: a coluna faz o aviso sair junto com essa organização.
alter table public.notificacoes add column origem_org text references public.organizacoes (id) on delete cascade;
create index notificacoes_origem_org on public.notificacoes (origem_org) where origem_org is not null;

create or replace function public.oferecer_ajuda(p_animal_id text, p_tipo text, p_mensagem text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  origem text := (select nome from public.organizacoes where id = org);
  a public.animais;
begin
  if char_length(btrim(coalesce(p_tipo, ''))) not between 1 and 80 or char_length(btrim(coalesce(p_mensagem, ''))) not between 5 and 400 then
    perform interno.recusar('Escreva uma mensagem curta.');
  end if;
  select * into a from public.animais where id = p_animal_id and org_id <> org;
  if not found or not interno.pode_ver(a, org) then perform interno.recusar('Este animal não está mais compartilhado com a rede.'); end if;
  insert into public.notificacoes (org_id, tipo, texto, detalhe, link, data, origem_org)
  values (a.org_id, 'rede', origem || ' ' || btrim(p_tipo) || ' ' || a.nome, btrim(p_mensagem), '/painel/animais/' || a.id, clock_timestamp(), org);
end $$;

-- Só a função excluir-conta chama, com a chave de serviço, depois de conferir a sessão e a senha. Por isso recebe a conta,
-- em vez de começar por exigir_org(). As fotos e a conta em auth.users saem por lá: o SQL não apaga arquivos.
create function public.excluir_organizacao(p_usuario uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := (select org_id from public.membros where usuario_id = p_usuario);
begin
  if org is null then return; end if;
  -- Avisos de antes da coluna origem_org.
  delete from public.notificacoes n using public.organizacoes o
  where o.id = org and n.origem_org is null and n.tipo = 'rede' and n.org_id <> org and starts_with(n.texto, o.nome || ' ');
  delete from public.organizacoes where id = org;
end $$;

revoke all on function public.excluir_organizacao(uuid) from public, anon, authenticated;
grant execute on function public.excluir_organizacao(uuid) to service_role;
