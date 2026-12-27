// Leituras da própria organização: o RLS devolve só o que é dela, e a sessão é exigida antes.
import type { Lar, Solicitacao } from "@/domain/tipos";
import { larDaLinha, solicitacaoDaLinha } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { resultado } from "./erros";

type Linhas = Record<string, unknown>[];

/** Linhas da tabela em ordem de criação, como o modo demonstração as guarda. */
export async function lerProprios<T>(ctx: Contexto, tabela: string, ordem: string, converter: (l: Record<string, unknown>) => T): Promise<T[]> {
  await exigirSessao(ctx);
  const linhas = resultado<Linhas>(await ctx.cliente.from(tabela).select("*").order(ordem).order("id"));
  return linhas.map(converter);
}

export const minhasSolicitacoes = (ctx: Contexto): Promise<Solicitacao[]> => lerProprios(ctx, "solicitacoes", "criada_em", solicitacaoDaLinha);
export const meusLares = (ctx: Contexto): Promise<Lar[]> => lerProprios(ctx, "lares", "nome", larDaLinha);

/** Para trocar a marca de pessoa pelo nome: solicitações e lares da organização. */
export async function pessoasCitaveis(ctx: Contexto) {
  const [solicitacoes, lares] = await Promise.all([minhasSolicitacoes(ctx), meusLares(ctx)]);
  return { solicitacoes, lares };
}
