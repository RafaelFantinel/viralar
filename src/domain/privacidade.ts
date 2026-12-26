// Regras de privacidade (LGPD) que valem para a tela e para os dados.
import { DIA } from "./rotulos";
import type { Adocao, Solicitacao } from "./tipos";

/** Muda sempre que o texto da página de privacidade mudar: cada solicitação guarda a versão que a pessoa leu. */
export const VERSAO_PRIVACIDADE = "2026-12-26";

/** Prazo provisório: precisa ser confirmado com as organizações e com o jurídico. */
export const DIAS_GUARDA_ENCERRADAS = 180;

type Encerrada = Pick<Solicitacao, "id" | "etapa" | "encerradaEm">;

/** Solicitações ligadas a uma adoção ficam: fazem parte do histórico do animal. */
export function guardaVencida(solicitacao: Encerrada, adocoes: Pick<Adocao, "solicitacaoId">[], agora: number): boolean {
  const { id, etapa, encerradaEm } = solicitacao;
  if (etapa !== "encerrada" || !encerradaEm) return false;
  return agora - encerradaEm > DIAS_GUARDA_ENCERRADAS * DIA && !adocoes.some((a) => a.solicitacaoId === id);
}
