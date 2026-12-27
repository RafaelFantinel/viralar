import { doBanco, recusar, type ErroDoBanco, type Resultado } from "./resposta.ts";

export const MENSAGEM_NAO_CONFIRMADO = "Não conseguimos confirmar que você é uma pessoa. Tente de novo.";

export interface PedidoInteresse { p_animal_id: string; campos: Record<string, unknown>; p_versao_privacidade: string; p_nota: number }

interface Dependencias {
  captchaValido(token: unknown): Promise<boolean>;
  gravar(pedido: PedidoInteresse): Promise<{ data: unknown; error: ErroDoBanco | null }>;
}

/** Só grava depois da verificação. Os limites dos campos ficam nas restrições do banco. */
export async function tratarInteresse(corpo: unknown, { captchaValido, gravar }: Dependencias): Promise<Resultado> {
  const { verificacao, animalId, campos, versao, nota } = (corpo ?? {}) as Record<string, unknown>;
  if (!(await captchaValido(verificacao))) return recusar(MENSAGEM_NAO_CONFIRMADO);
  const { data, error } = await gravar({
    p_animal_id: String(animalId ?? ""), campos: (campos ?? {}) as Record<string, unknown>, p_versao_privacidade: String(versao ?? ""), p_nota: Math.round(Number(nota) || 0),
  });
  return error ? doBanco(error) : { status: 200, corpo: { id: data } };
}
