/** Compara sem parar na primeira diferença, para o tempo de resposta não revelar o segredo. Vazio nunca confere. */
export function segredoConfere(esperado: string | undefined, recebido: string | null | undefined): boolean {
  if (!esperado || !recebido || esperado.length !== recebido.length) return false;
  let diferenca = 0;
  for (let i = 0; i < esperado.length; i++) diferenca |= esperado.charCodeAt(i) ^ recebido.charCodeAt(i);
  return diferenca === 0;
}
