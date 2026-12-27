// Roda antes do `npm run build`: sem o Supabase ou a verificação contra robôs configurados, o build para aqui, em vez de
// gerar um app sem dados ou um formulário de interesse que não envia.
// Lê os .env* como o `next build` lê (mesma ordem; o que já está no ambiente vence).
import nextEnv from "@next/env";
import { mensagemDeConfiguracao, variaveisFaltando } from "@/infrastructure/supabase/configuracao";
import { chaveDaVerificacao, VARIAVEL_VERIFICACAO } from "@/lib/verificacao";

const MODO_DESENVOLVIMENTO = false; // o build usa os arquivos .env de produção

nextEnv.loadEnvConfig(process.cwd(), MODO_DESENVOLVIMENTO, { info: () => {}, error: console.error });

const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_TURNSTILE_SITE_KEY } = process.env;
const faltando = variaveisFaltando({ NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY });
if (faltando.length > 0) {
  console.error(`\n${mensagemDeConfiguracao(faltando)}\n`);
  process.exit(1);
}
if (!chaveDaVerificacao({ chave: NEXT_PUBLIC_TURNSTILE_SITE_KEY, supabase: NEXT_PUBLIC_SUPABASE_URL })) {
  console.error(`\nFalta configurar a verificação contra robôs: ${VARIAVEL_VERIFICACAO}.\nCrie um site no Cloudflare Turnstile e use a chave pública dele. Só com o Supabase local ela é dispensada.\n`);
  process.exit(1);
}
