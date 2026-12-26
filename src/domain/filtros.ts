import { ESPECIES } from "./rotulos";
import { faixaIdade, normalizar } from "./texto";
import type { Animal, OrganizacaoPublica } from "./tipos";

export type ConvivioFiltro = "criancas" | "caes" | "gatos";

/** Listas vazias ou ausentes não filtram. */
export interface FiltrosAnimais {
  busca?: string;
  especie?: string[];
  porte?: string[];
  sexo?: string[];
  idade?: string[];
  org?: string[];
  cidade?: string[];
  status?: string[];
  nivel?: string[];
  convivio?: ConvivioFiltro[];
}

const aceita = (selecionados: string[] | undefined, valor: string | undefined) =>
  !selecionados?.length || (valor !== undefined && selecionados.includes(valor));

export function filtrarAnimais<A extends Animal>(animais: A[], filtros: FiltrosAnimais, organizacoes: OrganizacaoPublica[]): A[] {
  const cidadeDe = Object.fromEntries(organizacoes.map((o) => [o.id, o.cidade]));
  const busca = normalizar(filtros.busca);
  return animais.filter((a) =>
    aceita(filtros.especie, a.especie) && aceita(filtros.porte, a.porte) && aceita(filtros.sexo, a.sexo)
    && aceita(filtros.idade, faixaIdade(a.idadeMeses)) && aceita(filtros.org, a.orgId)
    && aceita(filtros.cidade, cidadeDe[a.orgId]) && aceita(filtros.status, a.status) && aceita(filtros.nivel, a.nivel)
    && (filtros.convivio ?? []).every((com) => a[com] === true)
    && (!busca || normalizar(`${a.nome} ${a.raca} ${ESPECIES[a.especie]} ${cidadeDe[a.orgId]}`).includes(busca)));
}
