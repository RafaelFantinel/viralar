// Prazo de guarda no dublê: como o servidor, apaga pedidos encerrados há mais tempo do que o aviso de privacidade promete.
import { guardaVencida } from "@/domain/privacidade";
import type { DadosDaRede } from "@/domain/tipos";

export const PREFIXO_INTERESSADO = "/painel/interessados/";

/** Tira a solicitação e os avisos sobre ela. */
export function apagarSolicitacao(r: DadosDaRede, id: string) {
  r.solicitacoes = r.solicitacoes.filter((s) => s.id !== id);
  r.notificacoes = r.notificacoes.filter((n) => n.link !== PREFIXO_INTERESSADO + id);
}

/** Devolve uma cópia sem as solicitações com prazo de guarda vencido. */
export function apagarVencidas(salvos: DadosDaRede, agora: number): DadosDaRede {
  const dados: DadosDaRede = { ...salvos, solicitacoes: [...salvos.solicitacoes], notificacoes: [...salvos.notificacoes] };
  salvos.solicitacoes.filter((s) => guardaVencida(s, dados.adocoes, agora)).forEach((s) => apagarSolicitacao(dados, s.id));
  return dados;
}
