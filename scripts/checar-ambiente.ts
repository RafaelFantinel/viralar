// Roda antes do `npm run build`: sem o Supabase configurado, o build para aqui, em vez de gerar um app sem dados.
// Lê os .env* como o `next build` lê (mesma ordem; o que já está no ambiente vence).
import nextEnv from "@next/env";
import { mensagemDeConfiguracao, variaveisFaltando } from "@/infrastructure/supabase/configuracao";

const MODO_DESENVOLVIMENTO = false; // o build usa os arquivos .env de produção

nextEnv.loadEnvConfig(process.cwd(), MODO_DESENVOLVIMENTO, { info: () => {}, error: console.error });

const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = process.env;
const faltando = variaveisFaltando({ NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY });
if (faltando.length > 0) {
  console.error(`\n${mensagemDeConfiguracao(faltando)}\n`);
  process.exit(1);
}
