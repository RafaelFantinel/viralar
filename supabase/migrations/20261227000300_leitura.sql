-- Leituras que cruzam organizações. São security definer porque o RLS das tabelas só deixa ver a própria
-- organização; cada função devolve só o que src/domain/visibilidade.ts permite. Ver design.md, decisão 3.

-- estaNaVitrine e podeVer de src/domain/visibilidade.ts.
create function interno.esta_na_vitrine(a public.animais) returns boolean
language sql immutable set search_path = ''
as $$ select a.status = 'disponivel' and a.nivel = 'vitrine' $$;

create function interno.pode_ver(a public.animais, org text) returns boolean
language sql immutable set search_path = ''
as $$
  select (org is not null and a.org_id = org)
    or interno.esta_na_vitrine(a)
    or (org is not null and a.nivel <> 'privado' and a.status <> 'adotado')
$$;

-- animalSemGestao: em que lar o animal está só interessa à dona. A vitrine leva só a capa, para não pesar.
create function interno.sem_gestao(a public.animais, so_capa boolean) returns public.animais
language plpgsql immutable set search_path = ''
as $$
begin
  a.lar_id := null;
  if so_capa then a.fotos := a.fotos[1:1]; end if;
  return a;
end $$;

grant execute on function interno.esta_na_vitrine(public.animais), interno.pode_ver(public.animais, text),
  interno.sem_gestao(public.animais, boolean) to anon, authenticated;

create function public.vitrine() returns setof public.animais
language sql stable security definer set search_path = ''
as $$
  select (interno.sem_gestao(a, true)).* from public.animais a
  where interno.esta_na_vitrine(a)
  order by a.cadastrado_em desc, a.id
$$;

create function public.animal_publico(p_id text) returns setof public.animais
language sql stable security definer set search_path = ''
as $$ select (interno.sem_gestao(a, false)).* from public.animais a where a.id = p_id and interno.esta_na_vitrine(a) $$;

-- Só as colunas públicas existem nesta tabela; contato fica em organizacoes_contato.
create function public.organizacoes_publicas() returns setof public.organizacoes
language sql stable security definer set search_path = ''
as $$ select * from public.organizacoes order by criada_em, id $$;

create function public.animais_da_rede() returns setof public.animais
language plpgsql stable security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  return query
    select (interno.sem_gestao(a, false)).* from public.animais a
    where a.org_id <> org and interno.pode_ver(a, org)
    order by a.cadastrado_em desc, a.id;
end $$;

create function public.animal_de_parceiro(p_id text) returns setof public.animais
language plpgsql stable security definer set search_path = ''
as $$
declare org text := interno.exigir_org();
begin
  return query
    select (interno.sem_gestao(a, false)).* from public.animais a
    where a.id = p_id and a.org_id <> org and interno.pode_ver(a, org);
end $$;

-- Agregados de src/domain/indicadores.ts (contarAgregados). Os 90 dias e os 5 meses anteriores repetem
-- DIAS_ESPERA_LONGA e MESES_ANTERIORES; o teste de contrato compara os dois modos. Meses no fuso do Brasil.
create function public.indicadores_rede() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  fuso constant text := 'America/Sao_Paulo';
  meses_anteriores constant int := 5;
  dias_espera_longa constant int := 90;
  mes_atual timestamptz := date_trunc('month', now() at time zone fuso) at time zone fuso;
begin
  perform interno.exigir_org();
  return jsonb_build_object(
    'organizacoes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'org', jsonb_build_object('id', o.id, 'nome', o.nome, 'tipo', o.tipo, 'cidade', o.cidade, 'uf', o.uf, 'cor', o.cor, 'sobre', o.sobre),
        'valores', (
          select jsonb_agg(
            case when m = 0 then (select count(*) from public.adocoes ad where ad.org_id = o.id and ad.data >= mes_atual)
                 when h.org_id is not null then h.adocoes[meses_anteriores + 1 - m]
                 else (select count(*) from public.adocoes ad where ad.org_id = o.id
                         and ad.data >= mes_atual - make_interval(months => m) and ad.data < mes_atual - make_interval(months => m - 1))
            end order by m desc)
          from generate_series(0, meses_anteriores) m),
        'diasMedios', h.dias_medios,
        'pesoDias', coalesce((select sum(x) from unnest(h.adocoes) x), 0)
      ) order by o.criada_em, o.id)
      from public.organizacoes o left join public.historico_adocoes h on h.org_id = o.id), '[]'::jsonb),
    'naVitrine', (select count(*) from public.animais a where interno.esta_na_vitrine(a)),
    'esperandoMuito', (select count(*) from public.animais a
      where interno.esta_na_vitrine(a) and floor(extract(epoch from now() - a.cadastrado_em) / 86400) > dias_espera_longa),
    'etapas', (select jsonb_build_object(
      'nova', count(*) filter (where etapa = 'nova'), 'analise', count(*) filter (where etapa = 'analise'),
      'visita', count(*) filter (where etapa = 'visita'), 'adotada', count(*) filter (where etapa = 'adotada'),
      'encerrada', count(*) filter (where etapa = 'encerrada')) from public.solicitacoes)
  );
end $$;

revoke all on function public.vitrine(), public.animal_publico(text), public.organizacoes_publicas(),
  public.animais_da_rede(), public.animal_de_parceiro(text), public.indicadores_rede() from public;
grant execute on function public.vitrine(), public.animal_publico(text), public.organizacoes_publicas() to anon, authenticated;
grant execute on function public.animais_da_rede(), public.animal_de_parceiro(text), public.indicadores_rede() to authenticated;
