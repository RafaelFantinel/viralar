// Fica fora do componente de tela para o servidor também poder montar o perfil.
import type { VitrinePublica } from "@/application/vitrine-publica";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";

const MAXIMO_SEMELHANTES = 4;

export interface DadosPerfil {
  animal: Animal;
  org: OrganizacaoPublica;
  semelhantes: Animal[];
  /** Só as organizações citadas na tela. */
  orgPorId: Record<string, OrganizacaoPublica>;
  favoritos: string[];
  agora: number;
}

/** Mesma espécie, energia mais próxima primeiro e, no empate, quem espera há mais tempo. */
function escolherSemelhantes(animal: Animal, vitrine: Animal[]) {
  return vitrine
    .filter((a) => a.id !== animal.id && a.especie === animal.especie)
    .sort((a, b) => Math.abs(a.energia - animal.energia) - Math.abs(b.energia - animal.energia) || a.cadastradoEm - b.cadastradoEm)
    .slice(0, MAXIMO_SEMELHANTES);
}

export function montarPerfil(animal: Animal, { animais, organizacoes, agora }: VitrinePublica, favoritos: string[] = []): DadosPerfil {
  const semelhantes = escolherSemelhantes(animal, animais);
  const citadas = new Set([animal, ...semelhantes].map((a) => a.orgId));
  const orgPorId = Object.fromEntries(organizacoes.filter((o) => citadas.has(o.id)).map((o) => [o.id, o]));
  return { animal, org: orgPorId[animal.orgId], semelhantes, orgPorId, favoritos, agora };
}
