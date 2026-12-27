import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConfiguracaoSupabase } from "./configuracao";

// A sessão fica em cookies, para o proxy.ts enxergar antes de a página carregar.
export const criarClienteNavegador = ({ url, chavePublica }: ConfiguracaoSupabase): SupabaseClient => createBrowserClient(url, chavePublica);
