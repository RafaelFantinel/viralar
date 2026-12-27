// Confere na Cloudflare o token que o Turnstile deu ao navegador.
const ENDERECO = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** Limite documentado pela Cloudflare. */
const MAXIMO_TOKEN = 2048;
const ESPERA_MS = 10_000;

/** false: token recusado. Lança se não deu para conferir, para quem chama não gravar nada. */
export async function captchaValido(segredo: string | undefined, token: unknown, buscar: typeof fetch = fetch): Promise<boolean> {
  if (!segredo) throw new Error("Falta TURNSTILE_SECRET_KEY.");
  if (typeof token !== "string" || !token || token.length > MAXIMO_TOKEN) return false;
  const resposta = await buscar(ENDERECO, { method: "POST", body: new URLSearchParams({ secret: segredo, response: token }), signal: AbortSignal.timeout(ESPERA_MS) });
  if (!resposta.ok) throw new Error(`Turnstile respondeu ${resposta.status}.`);
  return ((await resposta.json()) as { success?: boolean }).success === true;
}
