// Chave pública do Cloudflare Turnstile, que confere se o envio de interesse parte de uma pessoa. A secreta fica só na
// Edge Function enviar-interesse.
export const VARIAVEL_VERIFICACAO = "NEXT_PUBLIC_TURNSTILE_SITE_KEY";
/** Chave de teste publicada pela Cloudflare: sempre aceita, e só serve com a chave secreta de teste do config.jsonc. */
export const CHAVE_DE_TESTE = "1x00000000000000000000AA";
const ENDERECOS_LOCAIS = ["localhost", "127.0.0.1"];

interface AmbienteVerificacao { chave?: string; supabase?: string }

function ehLocal(endereco = ""): boolean {
  return URL.canParse(endereco) && ENDERECOS_LOCAIS.includes(new URL(endereco).hostname);
}

/** A chave configurada; com o Supabase local, a de teste; em projeto hospedado sem chave, undefined. */
export const chaveDaVerificacao = ({ chave, supabase }: AmbienteVerificacao): string | undefined =>
  chave?.trim() || (ehLocal(supabase?.trim()) ? CHAVE_DE_TESTE : undefined);
