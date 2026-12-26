import type { Animal, Lar } from "./tipos";

export const ocupacaoDoLar = (lar: Pick<Lar, "id">, animais: Pick<Animal, "larId">[]) => animais.filter((a) => a.larId === lar.id).length;

/** Devolve o motivo de o lar não poder receber o animal, ou '' se pode. */
export function motivoParaNaoReceber(lar: Lar, animal: Animal, animais: Animal[]): string {
  if (!lar.ativo) return "Lar pausado";
  if (!lar.aceita.includes(animal.especie)) return `Não recebe ${animal.especie === "cao" ? "cães" : "gatos"}`;
  if (animal.larId !== lar.id && ocupacaoDoLar(lar, animais) >= lar.capacidade) return "Sem vaga";
  return "";
}
