import type { SupabaseClient } from "@supabase/supabase-js";
import { ErroSemSessao } from "@/application/erros";
import type { Armazenamento } from "@/application/portas";

export interface Contexto {
  cliente: SupabaseClient;
  /** Onde o navegador guarda o que é só do visitante, como favoritos. */
  armazenamento: Armazenamento;
  /** Endereço do app, para os links dos e-mails de confirmação e recuperação. */
  enderecoDoSite: string;
}

/** Sem sessão, nem pergunta ao banco: a resposta seria a mesma recusa, só mais lenta. */
export async function exigirSessao({ cliente }: Contexto): Promise<void> {
  const { data } = await cliente.auth.getSession();
  if (!data.session) throw new ErroSemSessao();
}
