import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface ConfiguracaoSupabase { url: string; chavePublica: string }

/** Lidas no build: sem as duas, o app fica no modo demonstração. */
export function configuracaoDoAmbiente(): ConfiguracaoSupabase | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && chavePublica ? { url, chavePublica } : null;
}

// A sessão fica em cookies, para o proxy.ts enxergar antes de a página carregar.
export const criarClienteNavegador = ({ url, chavePublica }: ConfiguracaoSupabase): SupabaseClient => createBrowserClient(url, chavePublica);
