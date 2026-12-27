/** Compara sem parar na primeira diferença, para o tempo de resposta não revelar o segredo. Vazio nunca confere. */
export function segredoConfere(esperado: string | undefined, recebido: string | null | undefined): boolean {
  if (!esperado || !recebido || esperado.length !== recebido.length) return false;
  let diferenca = 0;
  for (let i = 0; i < esperado.length; i++) diferenca |= esperado.charCodeAt(i) ^ recebido.charCodeAt(i);
  return diferenca === 0;
}

/** Os valores de edge_runtime.secrets no config.jsonc. O CLI os envia junto quando `secrets set` roda na pasta do projeto. */
export const SEGREDOS_DE_TESTE = ["1x0000000000000000000000000000000AA", "so-para-testes-locais"];

/** Recusa valor de teste em projeto hospedado: com a chave de teste do Turnstile, qualquer robô passaria. */
export function segredoDoAmbiente(valor: string | undefined, enderecoDoSupabase: string | undefined): string | undefined {
  const hospedado = enderecoDoSupabase?.startsWith("https://") ?? true;
  if (hospedado && valor && SEGREDOS_DE_TESTE.includes(valor)) throw new Error("Segredo de teste num projeto hospedado. Veja o README.");
  return valor;
}
