// Formato das respostas das funções: { mensagem } só quando o texto pode ir para a tela.
export interface Resultado { status: number; corpo: Record<string, unknown> }

export const recusar = (mensagem: string, status = 400): Resultado => ({ status, corpo: { mensagem } });

/** Erro do banco: o hint marca as recusas escritas para a pessoa (interno.recusar). */
export interface ErroDoBanco { message: string; hint?: string | null }

export function doBanco(erro: ErroDoBanco): Resultado {
  if (erro.hint === "erro_de_uso") return recusar(erro.message);
  throw new Error(erro.message);
}
