-- Interesse de visitantes, ajuda entre organizações, notificações, ajustes e criação da organização na confirmação do e-mail.

create extension if not exists unaccent with schema extensions;

-- normalizar() de src/domain/texto.ts: minúsculas, sem acento, sem espaço nas pontas.
create function interno.normalizar(t text) returns text
language sql stable set search_path = ''
as $$ select extensions.unaccent(lower(btrim(coalesce(t, '')))) $$;

-- Visitante sem conta. Só aceita animal na vitrine e devolve só o id: quem enviou não lê nada de volta.
-- A nota de compatibilidade vem do navegador (src/domain/compatibilidade.ts, pesos provisórios) e só entra
-- no texto do aviso para a organização; a ficha do interessado recalcula a partir do perfil.
create function public.enviar_interesse(p_animal_id text, campos jsonb, p_versao_privacidade text, p_nota int) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  c public.solicitacoes := jsonb_populate_record(null::public.solicitacoes, campos);
  a public.animais;
  novo text;
begin
  select * into a from public.animais where id = p_animal_id for update;
  if not found or not interno.esta_na_vitrine(a) then perform interno.recusar('Este animal não está mais disponível para adoção.'); end if;
  if exists (select 1 from public.solicitacoes s where s.animal_id = a.id and interno.esta_aberta(s.etapa)
             and interno.normalizar(s.email) = interno.normalizar(c.email)) then
    perform interno.recusar('Você já enviou interesse por ' || a.nome || '. A organização vai responder pelo contato informado.');
  end if;
  if char_length(coalesce(p_versao_privacidade, '')) not between 1 and 20 then perform interno.recusar('Marque para continuar.'); end if;
  insert into public.solicitacoes (animal_id, org_id, nome, email, telefone, mensagem, perfil, etapa, criada_em, outros_animais, privacidade_versao, privacidade_em)
  values (a.id, a.org_id, c.nome, btrim(c.email), c.telefone, coalesce(c.mensagem, ''), c.perfil, 'nova', now(), coalesce(c.outros_animais, false), p_versao_privacidade, now())
  returning id into novo;
  perform interno.notificar(a.org_id, 'interesse', '{pessoa} quer adotar ' || a.nome, '/painel/interessados/' || novo,
    'Compatibilidade de ' || greatest(0, least(100, coalesce(p_nota, 0))) || '%', novo);
  return novo;
end $$;

-- Uma organização avisa a dona de um animal compartilhado; só chega à dona.
create function public.oferecer_ajuda(p_animal_id text, p_tipo text, p_mensagem text) returns void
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
  perform interno.notificar(a.org_id, 'rede', origem || ' ' || btrim(p_tipo) || ' ' || a.nome, '/painel/animais/' || a.id, btrim(p_mensagem));
end $$;

create function public.ler_notificacao(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  update public.notificacoes set lida = true where id = p_id and org_id = org;
  if not found then perform interno.nao_existe(); end if;
end $$;

create function public.ler_todas() returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  update public.notificacoes set lida = true where org_id = org and not lida;
end $$;

create function public.salvar_organizacao(campos jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  update public.organizacoes set nome = campos ->> 'nome', cidade = campos ->> 'cidade', sobre = coalesce(campos ->> 'sobre', '') where id = org;
  update public.organizacoes_contato set responsavel = campos ->> 'responsavel', telefone = campos ->> 'telefone',
    nivel_padrao = campos ->> 'nivel_padrao', canais = campos -> 'canais'
  where org_id = org;
end $$;

-- A organização nasce quando o e-mail é confirmado, com os campos que o cadastro guardou na conta.
-- Os metadados vêm de quem se cadastrou: servem só para preencher a organização, nunca para dar permissão.
-- Cores das organizações novas, como CORES_NOVAS_ORGS em src/infrastructure/mock/sessao.ts.
create function interno.criar_organizacao_da_conta() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  dados jsonb := new.raw_user_meta_data;
  cores constant text[] := array['#7b3fa0', '#c2387f', '#5b6b8c'];
  nova text;
begin
  if new.email_confirmed_at is null or dados ->> 'nome' is null
     or exists (select 1 from public.membros where usuario_id = new.id) then
    return new;
  end if;
  insert into public.organizacoes (nome, tipo, cidade, uf, cor)
  values (btrim(dados ->> 'nome'), dados ->> 'tipo', btrim(dados ->> 'cidade'), upper(dados ->> 'uf'),
    cores[1 + (select count(*) from public.organizacoes) % array_length(cores, 1)])
  returning id into nova;
  insert into public.organizacoes_contato (org_id, responsavel, email, telefone, nivel_padrao)
  values (nova, btrim(dados ->> 'responsavel'), new.email, btrim(dados ->> 'telefone'), dados ->> 'nivel_padrao');
  insert into public.membros (usuario_id, org_id) values (new.id, nova);
  return new;
end $$;

create trigger criar_organizacao_ao_confirmar
after insert or update of email_confirmed_at on auth.users
for each row execute function interno.criar_organizacao_da_conta();

revoke all on function interno.normalizar(text), interno.criar_organizacao_da_conta() from public;
revoke all on function public.enviar_interesse(text, jsonb, text, int), public.oferecer_ajuda(text, text, text), public.ler_notificacao(text),
  public.ler_todas(), public.salvar_organizacao(jsonb) from public;
grant execute on function public.enviar_interesse(text, jsonb, text, int) to anon, authenticated;
grant execute on function public.oferecer_ajuda(text, text, text), public.ler_notificacao(text), public.ler_todas(),
  public.salvar_organizacao(jsonb) to authenticated;
