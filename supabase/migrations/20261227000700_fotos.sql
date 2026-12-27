-- Fotos dos animais no Storage. `fotos` guarda o original, privado; `vitrine` guarda a cópia pública só de quem está
-- na vitrine. O caminho é o mesmo nos dois: <org_id>/<uuid>.<jpg|webp>. Quem copia e apaga arquivos é o adaptador,
-- pela API: o Storage não deixa o SQL fazer isso.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('fotos', 'fotos', false, 1048576, array['image/jpeg', 'image/webp']),
  ('vitrine', 'vitrine', true, 1048576, array['image/jpeg', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create function interno.caminho_de_foto(org text, caminho text) returns boolean
language sql immutable set search_path = ''
as $$
  select caminho is not null and split_part(caminho, '/', 1) = org
    and substr(caminho, char_length(org) + 2) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|webp)$'
$$;

create function interno.fotos_da_pasta(org text, fotos text[]) returns boolean
language sql immutable set search_path = ''
as $$ select coalesce(bool_and(interno.caminho_de_foto(org, f)), true) from unnest(fotos) f $$;

-- Data URL e caminho estático não viram arquivo por SQL. Até aqui só existem dados fictícios, que o seed recria.
update public.animais set fotos = '{}' where not interno.fotos_da_pasta(org_id, fotos);

-- A pasta precisa ser da própria organização: usar o caminho da foto privada de outra daria acesso a ela.
alter table public.animais add constraint animais_fotos_da_propria_pasta check (interno.fotos_da_pasta(org_id, fotos));
create index animais_fotos on public.animais using gin (fotos);

create function interno.pode_ler_foto(caminho text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.animais a where a.fotos @> array[caminho] and interno.pode_ver(a, interno.org_da_conta()))
$$;

create function interno.foto_na_vitrine(caminho text) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.animais a where a.fotos @> array[caminho] and interno.esta_na_vitrine(a)) $$;

create policy "fotos: ler as que pode ver" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (split_part(name, '/', 1) = (select interno.org_da_conta()) or interno.pode_ler_foto(name)));
create policy "fotos: enviar para a propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and interno.caminho_de_foto((select interno.org_da_conta()), name));
create policy "fotos: apagar da propria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and split_part(name, '/', 1) = (select interno.org_da_conta()));

-- O endereço público não passa por política; estas valem para listar, publicar e recolher.
create policy "vitrine: listar a propria pasta" on storage.objects for select to authenticated
  using (bucket_id = 'vitrine' and split_part(name, '/', 1) = (select interno.org_da_conta()));
create policy "vitrine: publicar foto de animal na vitrine" on storage.objects for insert to authenticated
  with check (bucket_id = 'vitrine' and interno.caminho_de_foto((select interno.org_da_conta()), name) and interno.foto_na_vitrine(name));
create policy "vitrine: recolher da propria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'vitrine' and split_part(name, '/', 1) = (select interno.org_da_conta()));

-- Compara os animais da organização com os arquivos dela e diz o que falta fazer no Storage.
-- Um original sem animal pode ser um envio em andamento em outra aba: só entra em "apagar" depois de uma hora.
create function public.fotos_a_conferir() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  org text := interno.exigir_org();
  tolerancia constant interval := interval '1 hour';
begin
  return (
    with em_uso as (
      select f as caminho, bool_or(interno.esta_na_vitrine(a)) as na_vitrine
      from public.animais a, unnest(a.fotos) f where a.org_id = org group by f
    ), arquivos as (
      select bucket_id, name as caminho, created_at from storage.objects
      where bucket_id in ('fotos', 'vitrine') and split_part(name, '/', 1) = org
    ), originais as (select * from arquivos where bucket_id = 'fotos'
    ), publicos as (select * from arquivos where bucket_id = 'vitrine')
    select jsonb_build_object(
      'publicar', (select coalesce(jsonb_agg(u.caminho), '[]') from em_uso u join originais o using (caminho)
        where u.na_vitrine and not exists (select 1 from publicos p where p.caminho = u.caminho)),
      'recolher', (select coalesce(jsonb_agg(p.caminho), '[]') from publicos p
        where not exists (select 1 from em_uso u where u.caminho = p.caminho and u.na_vitrine)),
      'apagar', (select coalesce(jsonb_agg(o.caminho), '[]') from originais o
        where o.created_at < now() - tolerancia and not exists (select 1 from em_uso u where u.caminho = o.caminho)))
  );
end $$;

revoke all on function interno.caminho_de_foto(text, text), interno.fotos_da_pasta(text, text[]), interno.pode_ler_foto(text),
  interno.foto_na_vitrine(text), public.fotos_a_conferir() from public;
grant execute on function interno.caminho_de_foto(text, text), interno.pode_ler_foto(text), interno.foto_na_vitrine(text),
  public.fotos_a_conferir() to authenticated;
