-- Prazo de guarda de quem pediu para adotar: guardaVencida de src/domain/privacidade.ts, rodando no servidor.
-- Os 180 dias repetem DIAS_GUARDA_ENCERRADAS; tests/integration/supabase/retencao.test.ts compara os dois.

create extension if not exists pg_cron with schema pg_catalog;

-- Em interno, para não virar RPC. Pedido que virou adoção fica com o histórico do animal, mesmo se ele foi devolvido.
create function interno.apagar_encerradas() returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  dias_guarda constant int := 180;
  vencidas text[];
begin
  select coalesce(array_agg(s.id), '{}') into vencidas from public.solicitacoes s
  where s.etapa = 'encerrada' and s.encerrada_em < now() - make_interval(days => dias_guarda)
    and not exists (select 1 from public.adocoes a where a.solicitacao_id = s.id);
  delete from public.notificacoes n using unnest(vencidas) v where n.link = '/painel/interessados/' || v;
  delete from public.solicitacoes where id = any (vencidas);
  return cardinality(vencidas);
end $$;

revoke all on function interno.apagar_encerradas() from public, anon, authenticated;

-- 06:00 UTC é 03:00 em Brasília.
select cron.schedule('apagar-encerradas', '0 6 * * *', 'select interno.apagar_encerradas()');
