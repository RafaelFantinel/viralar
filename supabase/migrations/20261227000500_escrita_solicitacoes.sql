-- Solicitações, adoção e devolução. Regras e textos iguais a src/infrastructure/mock/solicitacoes.ts.
-- Só a organização dona do animal toca a solicitação.

create function interno.esta_aberta(etapa text) returns boolean
language sql immutable set search_path = ''
as $$ select etapa in ('nova', 'analise', 'visita') $$;

create function interno.solicitacao_propria(org text, id text) returns public.solicitacoes
language plpgsql set search_path = ''
as $$
declare s public.solicitacoes;
begin
  select * into s from public.solicitacoes where solicitacoes.id = solicitacao_propria.id and org_id = org for update;
  if not found then perform interno.nao_existe(); end if;
  return s;
end $$;

create function interno.nao_adotada(s public.solicitacoes) returns void
language plpgsql set search_path = ''
as $$ begin if s.etapa = 'adotada' then perform interno.recusar('Esta adoção já foi registrada.'); end if; end $$;

create function public.mover_solicitacao(p_id text, p_etapa text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  s public.solicitacoes := interno.solicitacao_propria(org, p_id);
  a public.animais;
begin
  if not interno.esta_aberta(p_etapa) then perform interno.recusar('Registre a adoção ou encerre a solicitação para concluir.'); end if;
  perform interno.nao_adotada(s);
  select * into a from public.animais where id = s.animal_id;
  if a.status = 'adotado' then perform interno.recusar(a.nome || ' já foi adotado.'); end if;
  update public.solicitacoes set etapa = p_etapa, motivo = '', encerrada_em = null where id = p_id;
end $$;

create function public.anotar(p_id text, p_anotacoes text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  perform interno.solicitacao_propria(org, p_id);
  update public.solicitacoes set anotacoes = p_anotacoes where id = p_id;
end $$;

create function public.encerrar(p_id text, p_motivo text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  perform interno.nao_adotada(interno.solicitacao_propria(org, p_id));
  update public.solicitacoes set etapa = 'encerrada', motivo = p_motivo, encerrada_em = now() where id = p_id;
end $$;

-- Tudo junto: solicitação adotada, animal fora da vitrine, outras abertas encerradas, adoção e movimentação.
create function public.registrar_adocao(p_id text, p_data timestamptz, p_observacoes text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  s public.solicitacoes := interno.solicitacao_propria(org, p_id);
  a public.animais := interno.animal_proprio(org, s.animal_id);
  encerradas int;
begin
  if p_data > now() then perform interno.recusar('Use uma data até hoje.'); end if;
  if a.status = 'adotado' then perform interno.recusar(a.nome || ' já foi adotado.'); end if;
  update public.solicitacoes set etapa = 'adotada', encerrada_em = null where id = p_id;
  update public.animais set status = 'adotado', lar_id = null where id = a.id returning * into a;
  update public.solicitacoes set etapa = 'encerrada', motivo = 'Animal adotado por outra pessoa', encerrada_em = now()
  where animal_id = a.id and id <> p_id and interno.esta_aberta(etapa);
  get diagnostics encerradas = row_count;
  insert into public.adocoes (org_id, animal_id, solicitacao_id, adotante, cidade, data, observacoes)
  values (org, a.id, p_id, s.nome, coalesce(s.perfil ->> 'cidade', ''), p_data, p_observacoes);
  perform interno.movimentar(org, a.id, 'adocao', 'Adoção registrada para {pessoa}', p_id);
  return jsonb_build_object('animal', to_jsonb(a), 'encerradas', encerradas);
end $$;

create function public.registrar_devolucao(p_adocao_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  registro public.adocoes;
  a public.animais;
begin
  select * into registro from public.adocoes where id = p_adocao_id and org_id = org for update;
  if not found then perform interno.nao_existe(); end if;
  a := interno.animal_proprio(org, registro.animal_id);
  update public.adocoes set devolvida_em = now() where id = p_adocao_id;
  update public.animais set status = 'indisponivel' where id = a.id;
  update public.solicitacoes set etapa = 'encerrada', motivo = 'Animal devolvido', encerrada_em = now()
  where id = registro.solicitacao_id and org_id = org;
  perform interno.movimentar(org, a.id, 'devolucao', 'Devolvido por {pessoa}', registro.solicitacao_id);
end $$;

create function public.retirar_outros_animais(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  perform interno.solicitacao_propria(org, p_id);
  update public.solicitacoes set outros_animais = false where id = p_id;
end $$;

-- Apaga os dados da pessoa. Adoções devolvidas continuam na contagem, sem identificar ninguém.
create function public.excluir_solicitacao(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  s public.solicitacoes := interno.solicitacao_propria(org, p_id);
begin
  if s.etapa = 'adotada' then perform interno.recusar('Esta pessoa tem uma adoção em vigor. Os dados fazem parte desse registro.'); end if;
  update public.adocoes set adotante = 'pessoa removida', cidade = '', observacoes = '' where solicitacao_id = p_id and org_id = org;
  delete from public.notificacoes where org_id = org and link = '/painel/interessados/' || p_id;
  delete from public.solicitacoes where id = p_id;
end $$;

revoke all on function interno.esta_aberta(text), interno.solicitacao_propria(text, text), interno.nao_adotada(public.solicitacoes) from public;
revoke all on function public.mover_solicitacao(text, text), public.anotar(text, text), public.encerrar(text, text),
  public.registrar_adocao(text, timestamptz, text), public.registrar_devolucao(text), public.retirar_outros_animais(text),
  public.excluir_solicitacao(text) from public;
grant execute on function public.mover_solicitacao(text, text), public.anotar(text, text), public.encerrar(text, text),
  public.registrar_adocao(text, timestamptz, text), public.registrar_devolucao(text), public.retirar_outros_animais(text),
  public.excluir_solicitacao(text) to authenticated;
