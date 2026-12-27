"use server";

import { updateTag } from "next/cache";
import { ETIQUETA_VITRINE } from "@/infrastructure/supabase/vitrine-publica";

/**
 * A vitrine mudou no banco: a próxima visita espera a leitura nova em vez de receber o HTML guardado.
 * Não confere sessão porque não lê nem grava dados, e depois de excluir a conta a sessão já não vale.
 */
export async function renovarVitrine(): Promise<void> {
  updateTag(ETIQUETA_VITRINE);
}
