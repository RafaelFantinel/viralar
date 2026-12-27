import type { Repositorio } from "@/application/portas";
import { criarAnimaisSupabase } from "./animais";
import type { Contexto } from "./contexto";
import { criarRedeSupabase } from "./rede";
import { criarSessaoSupabase } from "./sessao";
import { criarSolicitacoesSupabase } from "./solicitacoes";
import { criarVitrineSupabase } from "./vitrine";

export function criarRepositorioSupabase(ctx: Contexto): Repositorio {
  return {
    sessao: criarSessaoSupabase(ctx),
    vitrine: criarVitrineSupabase(ctx),
    animais: criarAnimaisSupabase(ctx),
    solicitacoes: criarSolicitacoesSupabase(ctx),
    rede: criarRedeSupabase(ctx),
  };
}
