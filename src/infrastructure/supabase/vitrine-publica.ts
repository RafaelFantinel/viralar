// Leitura da área pública no servidor, em cache para todos os visitantes. Só entra aqui o que um visitante sem conta vê:
// o cliente é anônimo, sem cookies, e as funções do banco devolvem apenas quem está na vitrine.
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { VitrinePublica } from "@/application/vitrine-publica";
import type { Animal } from "@/domain/tipos";
import { exigirConfiguracao } from "./configuracao";
import { criarVitrineSupabase } from "./vitrine";

/** Uma etiqueta só: o perfil também mostra animais parecidos, então qualquer mudança na vitrine renova os dois. */
export const ETIQUETA_VITRINE = "vitrine";

function lerComoVisitante() {
  const { url, chavePublica } = exigirConfiguracao();
  const cliente = createClient(url, chavePublica, { auth: { persistSession: false, autoRefreshToken: false } });
  // Favoritos são do navegador; no servidor não há onde guardar.
  return criarVitrineSupabase({ cliente, armazenamento: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, enderecoDoSite: "" });
}

export async function lerVitrinePublica(): Promise<VitrinePublica> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_VITRINE);
  const vitrine = lerComoVisitante();
  const [animais, organizacoes] = await Promise.all([vitrine.vitrine(), vitrine.organizacoes()]);
  return { animais, organizacoes, agora: Date.now() };
}

/** Com todas as fotos e a história, que a lista não traz. Chame só com id que está na vitrine, para não guardar id inventado. */
export async function lerAnimalPublico(id: string): Promise<Animal | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_VITRINE);
  return (await lerComoVisitante().animalPublico(id)) ?? null;
}
