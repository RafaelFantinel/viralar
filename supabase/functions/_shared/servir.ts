// Parte comum das funções no Deno: CORS, leitura do JSON e erro inesperado sem detalhe na resposta.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2.121.0/cors";
import type { Resultado } from "./resposta.ts";
import { segredoDoAmbiente } from "./segredo.ts";

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };

/** Ignora o RLS: só depois de conferir quem pede. */
export const criarAdmin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, semSessao);
export const criarVisitante = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, semSessao);

export const lerSegredo = (nome: string) => segredoDoAmbiente(Deno.env.get(nome), Deno.env.get("SUPABASE_URL"));

const responder = ({ status, corpo }: Resultado) => Response.json(corpo, { status, headers: corsHeaders });

export function servir(tratar: (corpo: unknown, req: Request) => Promise<Resultado>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (req.method !== "POST") return responder({ status: 405, corpo: {} });
    try {
      return responder(await tratar(await req.json().catch(() => null), req));
    } catch (erro) {
      // Só a mensagem: o corpo do pedido tem dados pessoais e não pode ir para o registro.
      console.error("Falha na função", erro instanceof Error ? erro.message : String(erro));
      return responder({ status: 500, corpo: {} });
    }
  });
}
