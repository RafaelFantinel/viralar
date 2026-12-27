-- Aviso por e-mail de notificação nova. O banco só diz quem avisar e chama a Edge Function enviar-avisos de tempos em
-- tempos, fora da transação de quem gerou a notificação: falha no envio nunca desfaz um interesse.
create extension if not exists pg_net with schema extensions;

alter table public.notificacoes
  add column email_situacao text not null default 'pendente' check (email_situacao in ('pendente', 'enviado', 'dispensado')),
  add column email_em timestamptz;
-- O que já existia não vira e-mail.
update public.notificacoes set email_situacao = 'dispensado', email_em = now();
create index notificacoes_email_pendente on public.notificacoes (org_id) where email_situacao = 'pendente';

-- Só a função enviar-avisos chama, com a chave de serviço; por isso não começa por exigir_org().
-- Devolve contagens e o e-mail da própria organização: nada de quem pediu nem do animal.
create function public.avisos_pendentes() returns table (org_id text, email text, interesses int, rede int, ids text[])
language plpgsql security definer set search_path = ''
as $$
declare
  intervalo constant interval := '1 hour';
  -- Depois disso o aviso já não ajuda; também é o limite das novas tentativas quando o envio falha.
  validade constant interval := '24 hours';
begin
  update public.notificacoes n set email_situacao = 'dispensado', email_em = now()
  where n.email_situacao = 'pendente' and (
    n.lida or n.data < now() - validade
    or not exists (select 1 from public.organizacoes_contato c where c.org_id = n.org_id and c.canais -> 'email' = 'true'::jsonb));
  return query
  select n.org_id, c.email, (count(*) filter (where n.tipo = 'interesse'))::int, (count(*) filter (where n.tipo = 'rede'))::int, array_agg(n.id order by n.id)
  from public.notificacoes n join public.organizacoes_contato c on c.org_id = n.org_id
  where n.email_situacao = 'pendente' and not exists (
    select 1 from public.notificacoes e where e.org_id = n.org_id and e.email_situacao = 'enviado' and e.email_em > now() - intervalo)
  group by n.org_id, c.email;
end $$;

create function public.registrar_avisos(p_ids text[], p_situacao text) returns void
language sql security definer set search_path = ''
as $$ update public.notificacoes set email_situacao = p_situacao, email_em = now() where id = any (p_ids) and email_situacao = 'pendente' $$;

revoke all on function public.avisos_pendentes(), public.registrar_avisos(text[], text) from public, anon, authenticated;
grant execute on function public.avisos_pendentes(), public.registrar_avisos(text[], text) to service_role;

-- Endereço e token ficam no Vault de cada projeto. Sem eles, como no banco local, a rotina não faz nada.
create function interno.disparar_avisos() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  endereco text;
  token text;
begin
  if not exists (select 1 from public.notificacoes where email_situacao = 'pendente') then return; end if;
  select decrypted_secret into endereco from vault.decrypted_secrets where name = 'avisos_url';
  select decrypted_secret into token from vault.decrypted_secrets where name = 'avisos_token';
  if endereco is null or token is null then return; end if;
  perform net.http_post(
    url := endereco, body := '{}'::jsonb, timeout_milliseconds := 30000,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || token));
end $$;

revoke all on function interno.disparar_avisos() from public, anon, authenticated;

select cron.schedule('disparar-avisos', '*/5 * * * *', 'select interno.disparar_avisos()');
