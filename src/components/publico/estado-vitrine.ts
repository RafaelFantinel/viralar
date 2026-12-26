// Estado da vitrine guardado no endereço, para que um link com filtros abra a mesma grade.
import type { ConvivioFiltro, FiltrosAnimais } from "@/domain/filtros";
import type { Animal } from "@/domain/tipos";

export const POR_PAGINA = 12;
export const CHAVES_FILTRO = ["especie", "porte", "idade", "sexo", "cidade", "org", "convivio"] as const;
export type ChaveFiltro = (typeof CHAVES_FILTRO)[number];

export const ORDENACOES = { espera: "Quem espera há mais tempo", recentes: "Chegaram agora", nome: "Nome (A a Z)" } as const;
export type Ordem = keyof typeof ORDENACOES;
const ORDEM_PADRAO: Ordem = "recentes";

export interface EstadoVitrine {
  busca: string;
  filtros: Record<ChaveFiltro, string[]>;
  ordem: Ordem;
  soFavoritos: boolean;
}

export const filtrosVazios = (): Record<ChaveFiltro, string[]> =>
  Object.fromEntries(CHAVES_FILTRO.map((c) => [c, []])) as unknown as Record<ChaveFiltro, string[]>;

export type ParametrosLidos = Pick<URLSearchParams, "get" | "getAll" | "has">;

export function lerEstado(parametros: ParametrosLidos): EstadoVitrine {
  const ordem = parametros.get("ordem");
  return {
    busca: parametros.get("busca") ?? "",
    filtros: Object.fromEntries(CHAVES_FILTRO.map((c) => [c, parametros.getAll(c)])) as Record<ChaveFiltro, string[]>,
    ordem: ordem && ordem in ORDENACOES ? (ordem as Ordem) : ORDEM_PADRAO,
    soFavoritos: parametros.has("favoritos"),
  };
}

export function escreverEstado({ busca, filtros, ordem, soFavoritos }: EstadoVitrine): string {
  const parametros = new URLSearchParams();
  if (busca) parametros.set("busca", busca);
  CHAVES_FILTRO.forEach((c) => filtros[c].forEach((v) => parametros.append(c, v)));
  if (ordem !== ORDEM_PADRAO) parametros.set("ordem", ordem);
  if (soFavoritos) parametros.set("favoritos", "1");
  return parametros.toString();
}

export const paraFiltrosDoDominio = ({ busca, filtros }: EstadoVitrine): FiltrosAnimais =>
  ({ busca, ...filtros, convivio: filtros.convivio as ConvivioFiltro[] });

export const contarFiltrosAtivos = (filtros: Record<ChaveFiltro, string[]>) => CHAVES_FILTRO.reduce((n, c) => n + filtros[c].length, 0);

const COMPARADORES: Record<Ordem, (a: Animal, b: Animal) => number> = {
  espera: (a, b) => a.cadastradoEm - b.cadastradoEm,
  recentes: (a, b) => b.cadastradoEm - a.cadastradoEm,
  nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
};

export const ordenar = (animais: Animal[], ordem: Ordem) => [...animais].sort(COMPARADORES[ordem]);
