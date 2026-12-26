import type { z } from "zod";
import { ErroDeUso } from "../erros";

/** Valida dados que chegam ao adaptador; a primeira mensagem do esquema vira erro de uso. */
export function validar<E extends z.ZodType>(esquema: E, dados: unknown): z.output<E> {
  const resultado = esquema.safeParse(dados);
  if (!resultado.success) throw new ErroDeUso(resultado.error.issues[0]?.message ?? "Confira os dados e tente de novo.");
  return resultado.data;
}
