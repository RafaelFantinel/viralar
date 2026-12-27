import type { Repositorio } from "@/application/portas";
import { criarAnimaisSupabase } from "./animais";
import type { Contexto } from "./contexto";
import { criarRedeSupabase } from "./rede";
import { criarSessaoSupabase } from "./sessao";
import { criarSolicitacoesSupabase } from "./solicitacoes";
import { criarVitrineSupabase } from "./vitrine";

/** Onde o antigo modo demonstração guardava a rede fictícia, que não serve mais para nada neste navegador. */
export const CHAVE_DEMONSTRACAO_ANTIGA = "viralar:v2";

export function criarRepositorioSupabase(ctx: Contexto): Repositorio {
  ctx.armazenamento.removeItem(CHAVE_DEMONSTRACAO_ANTIGA);
  return {
    sessao: criarSessaoSupabase(ctx),
    vitrine: criarVitrineSupabase(ctx),
    animais: criarAnimaisSupabase(ctx),
    solicitacoes: criarSolicitacoesSupabase(ctx),
    rede: criarRedeSupabase(ctx),
  };
}
