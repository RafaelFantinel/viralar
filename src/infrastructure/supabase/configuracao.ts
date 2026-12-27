// Endereço e chave pública do Supabase, lidos no build. Sem os dois, o app não tem de onde ler os dados.
// Fica separado do cliente para o script do prebuild conferir a configuração sem carregar o Supabase.

export const VARIAVEIS_SUPABASE = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] as const;

export type AmbienteSupabase = Partial<Record<(typeof VARIAVEIS_SUPABASE)[number], string>>;

export interface ConfiguracaoSupabase { url: string; chavePublica: string }

export const variaveisFaltando = (ambiente: AmbienteSupabase) => VARIAVEIS_SUPABASE.filter((nome) => !ambiente[nome]?.trim());

export function mensagemDeConfiguracao(faltando: readonly string[]): string {
  return [
    `Falta configurar o Supabase: ${faltando.join(" e ")}.`,
    "Copie .env.example para .env.local e preencha com o API_URL e a chave publishable de `npx supabase status`",
    "(ou com os do projeto hospedado). Depois, rode o comando de novo.",
  ].join("\n");
}

// Lidas uma a uma, pelo nome: o Next só embute no bundle do navegador as variáveis escritas assim.
const ambienteDoBuild = (): AmbienteSupabase => ({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

/** A configuração do Supabase; sem ela, um erro que diz o que falta, para quem desenvolve e não para quem usa o app. */
export function exigirConfiguracao(ambiente: AmbienteSupabase = ambienteDoBuild()): ConfiguracaoSupabase {
  const faltando = variaveisFaltando(ambiente);
  if (faltando.length > 0) throw new Error(mensagemDeConfiguracao(faltando));
  return { url: ambiente.NEXT_PUBLIC_SUPABASE_URL!.trim(), chavePublica: ambiente.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim() };
}
