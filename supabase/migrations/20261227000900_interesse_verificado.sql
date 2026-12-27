-- O envio de interesse passa pela função enviar-interesse, que confere a verificação contra robôs antes.
-- Sem isto, qualquer script com a chave pública continuaria chamando o banco direto.
revoke execute on function public.enviar_interesse(text, jsonb, text, int) from public, anon, authenticated;
grant execute on function public.enviar_interesse(text, jsonb, text, int) to service_role;
