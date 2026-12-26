import type { Animal, Organizacao, OrganizacaoPublica } from "./tipos";

export const estaNaVitrine = (animal: Pick<Animal, "status" | "nivel">) =>
  animal.status === "disponivel" && animal.nivel === "vitrine";

/** orgId nulo representa o público sem login. */
export function podeVer(animal: Pick<Animal, "orgId" | "status" | "nivel">, orgId: string | null): boolean {
  if (orgId && animal.orgId === orgId) return true;
  if (estaNaVitrine(animal)) return true;
  return Boolean(orgId) && animal.nivel !== "privado" && animal.status !== "adotado";
}

/** Copia campo a campo: um campo novo em Organizacao não vaza por esquecimento. */
export const organizacaoPublica = ({ id, nome, tipo, cidade, uf, cor, sobre }: Organizacao): OrganizacaoPublica => ({ id, nome, tipo, cidade, uf, cor, sobre });

/** Em que lar o animal está só interessa à organização dona. */
export const animalSemGestao = (animal: Animal): Animal => ({ ...animal, larId: null });
