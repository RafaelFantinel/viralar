-- Escrita de animais e lares. Cada função começa por interno.exigir_org() e só toca linhas dessa organização;
-- roda numa transação, então falha no meio desfaz tudo. Regras e textos iguais a src/infrastructure/mock/animais.ts.

create function interno.rotulo_status(s text) returns text
language sql immutable set search_path = ''
as $$ select case s when 'disponivel' then 'Disponível' when 'reservado' then 'Reservado' when 'tratamento' then 'Em tratamento'
  when 'indisponivel' then 'Indisponível' when 'adotado' then 'Adotado' end $$;

create function interno.rotulo_nivel(n text) returns text
language sql immutable set search_path = ''
as $$ select case n when 'privado' then 'Privado' when 'rede' then 'Rede' when 'vitrine' then 'Vitrine' end $$;

-- clock_timestamp, e não now(): várias movimentações na mesma transação precisam ficar em ordem.
create function interno.movimentar(org text, animal text, tipo text, texto text, pessoa text default null) returns void
language sql set search_path = ''
as $$ insert into public.movimentacoes (org_id, animal_id, tipo, texto, data, pessoa_id) values (org, animal, tipo, texto, clock_timestamp(), pessoa) $$;

create function interno.notificar(org text, tipo text, texto text, link text, detalhe text default '', pessoa text default null) returns void
language sql set search_path = ''
as $$ insert into public.notificacoes (org_id, tipo, texto, detalhe, link, data, pessoa_id) values (org, tipo, texto, detalhe, link, clock_timestamp(), pessoa) $$;

create function interno.nao_existe() returns void
language sql set search_path = ''
as $$ select interno.recusar('Este registro não existe no seu ambiente.') $$;

-- buscarProprio: trava a linha para a transação e recusa o que não é da organização.
create function interno.animal_proprio(org text, id text) returns public.animais
language plpgsql set search_path = ''
as $$
declare a public.animais;
begin
  select * into a from public.animais where animais.id = animal_proprio.id and org_id = org for update;
  if not found then perform interno.nao_existe(); end if;
  return a;
end $$;

create function interno.lar_proprio(org text, id text) returns public.lares
language plpgsql set search_path = ''
as $$
declare l public.lares;
begin
  select * into l from public.lares where lares.id = lar_proprio.id and org_id = org for update;
  if not found then perform interno.nao_existe(); end if;
  return l;
end $$;

-- motivoParaNaoReceber de src/domain/lares.ts.
create function interno.motivo_para_nao_receber(l public.lares, a public.animais) returns text
language sql stable set search_path = ''
as $$
  select case
    when not l.ativo then 'Lar pausado'
    when not (a.especie = any (l.aceita)) then case a.especie when 'cao' then 'Não recebe cães' else 'Não recebe gatos' end
    when a.lar_id is distinct from l.id and (select count(*) from public.animais o where o.lar_id = l.id) >= l.capacidade then 'Sem vaga'
    else ''
  end
$$;

-- Os campos chegam em jsonb com os nomes das colunas; os limites ficam nas restrições das tabelas.
create function public.salvar_animal(campos jsonb) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  c public.animais := jsonb_populate_record(null::public.animais, campos);
  novo text;
begin
  if c.status = 'adotado' then perform interno.recusar('Use o registro de adoção ou de devolução para isso.'); end if;
  insert into public.animais (org_id, nome, especie, sexo, porte, idade_meses, raca, fotos, energia, criancas, caes, gatos, horas_sozinho,
    precisa_quintal, experiencia, cadastrado_em, status, nivel, lar_id, historia, castrado, vacinado, vermifugado)
  values (org, c.nome, c.especie, c.sexo, c.porte, c.idade_meses, c.raca, coalesce(c.fotos, '{}'), c.energia, c.criancas, c.caes, c.gatos,
    c.horas_sozinho, c.precisa_quintal, c.experiencia, now(), c.status, c.nivel, null, coalesce(c.historia, ''), c.castrado, c.vacinado, c.vermifugado)
  returning id into novo;
  perform interno.movimentar(org, novo, 'entrada', c.nome || ' entrou no cadastro');
  return novo;
end $$;

create function public.editar_animal(p_id text, campos jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  c public.animais := jsonb_populate_record(null::public.animais, campos);
begin
  perform interno.animal_proprio(org, p_id);
  update public.animais set nome = c.nome, especie = c.especie, sexo = c.sexo, porte = c.porte, idade_meses = c.idade_meses, raca = c.raca,
    fotos = coalesce(c.fotos, '{}'), energia = c.energia, criancas = c.criancas, caes = c.caes, gatos = c.gatos, horas_sozinho = c.horas_sozinho,
    precisa_quintal = c.precisa_quintal, experiencia = c.experiencia, historia = coalesce(c.historia, ''), castrado = c.castrado,
    vacinado = c.vacinado, vermifugado = c.vermifugado
  where id = p_id and org_id = org;
  perform interno.movimentar(org, p_id, 'edicao', 'Cadastro atualizado');
end $$;

-- "adotado" só entra e sai por registrar_adocao e registrar_devolucao.
create function public.mudar_status(p_id text, p_status text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  a public.animais := interno.animal_proprio(org, p_id);
begin
  if p_status = 'adotado' or a.status = 'adotado' then perform interno.recusar('Use o registro de adoção ou de devolução para isso.'); end if;
  perform interno.movimentar(org, p_id, 'status', 'Status mudou de ' || interno.rotulo_status(a.status) || ' para ' || interno.rotulo_status(p_status));
  update public.animais set status = p_status where id = p_id and org_id = org;
end $$;

create function public.mudar_nivel(p_id text, p_nivel text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  perform interno.animal_proprio(org, p_id);
  update public.animais set nivel = p_nivel where id = p_id and org_id = org;
  perform interno.movimentar(org, p_id, 'compartilhamento', 'Compartilhamento definido como ' || interno.rotulo_nivel(p_nivel));
end $$;

create function public.mover_para_lar(p_id text, p_lar_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  a public.animais := interno.animal_proprio(org, p_id);
  l public.lares;
  impedimento text;
begin
  if nullif(p_lar_id, '') is null then
    update public.animais set lar_id = null where id = p_id and org_id = org;
    perform interno.movimentar(org, p_id, 'lar', 'Voltou para a sede');
    return;
  end if;
  l := interno.lar_proprio(org, p_lar_id);
  impedimento := interno.motivo_para_nao_receber(l, a);
  if impedimento <> '' then perform interno.recusar(l.nome || ' não pode receber ' || a.nome || ': ' || lower(impedimento) || '.'); end if;
  update public.animais set lar_id = l.id where id = p_id and org_id = org;
  perform interno.movimentar(org, p_id, 'lar', 'Foi para o lar de {pessoa}', l.id);
end $$;

-- Remove o animal e tudo o que aponta para ele, inclusive avisos das solicitações apagadas junto.
create function public.excluir_animal(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  perform interno.animal_proprio(org, p_id);
  delete from public.notificacoes n where n.org_id = org and (n.link = '/painel/animais/' || p_id
    or n.link in (select '/painel/interessados/' || s.id from public.solicitacoes s where s.animal_id = p_id));
  delete from public.animais where id = p_id and org_id = org;
end $$;

create function public.salvar_lar(campos jsonb, p_id text default null) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  c public.lares := jsonb_populate_record(null::public.lares, campos);
begin
  if p_id is null then
    insert into public.lares (org_id, nome, bairro, cidade, telefone, capacidade, aceita, disponivel_ate, ativo, obs)
    values (org, c.nome, c.bairro, c.cidade, c.telefone, c.capacidade, c.aceita, c.disponivel_ate, coalesce(c.ativo, true), coalesce(c.obs, ''));
    return;
  end if;
  perform interno.lar_proprio(org, p_id);
  update public.lares set nome = c.nome, bairro = c.bairro, cidade = c.cidade, telefone = c.telefone, capacidade = c.capacidade,
    aceita = c.aceita, disponivel_ate = c.disponivel_ate, ativo = coalesce(c.ativo, true), obs = coalesce(c.obs, '')
  where id = p_id and org_id = org;
end $$;

-- Apaga os dados de quem cuida do lar; os animais que estavam lá voltam para a sede.
create function public.excluir_lar(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  a record;
begin
  perform interno.lar_proprio(org, p_id);
  for a in select id from public.animais where lar_id = p_id and org_id = org order by id loop
    update public.animais set lar_id = null where id = a.id;
    perform interno.movimentar(org, a.id, 'lar', 'Voltou para a sede');
  end loop;
  delete from public.lares where id = p_id and org_id = org;
end $$;

revoke all on function interno.rotulo_status(text), interno.rotulo_nivel(text), interno.movimentar(text, text, text, text, text),
  interno.notificar(text, text, text, text, text, text), interno.nao_existe(), interno.animal_proprio(text, text),
  interno.lar_proprio(text, text), interno.motivo_para_nao_receber(public.lares, public.animais) from public;

revoke all on function public.salvar_animal(jsonb), public.editar_animal(text, jsonb), public.mudar_status(text, text),
  public.mudar_nivel(text, text), public.mover_para_lar(text, text), public.excluir_animal(text),
  public.salvar_lar(jsonb, text), public.excluir_lar(text) from public;
grant execute on function public.salvar_animal(jsonb), public.editar_animal(text, jsonb), public.mudar_status(text, text),
  public.mudar_nivel(text, text), public.mover_para_lar(text, text), public.excluir_animal(text),
  public.salvar_lar(jsonb, text), public.excluir_lar(text) to authenticated;
